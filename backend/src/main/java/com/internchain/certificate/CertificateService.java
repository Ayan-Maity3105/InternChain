package com.internchain.certificate;

import com.internchain.blockchain.BlockchainService;
import com.internchain.certificate.dto.CertificateResponse;
import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.enrollment.EnrollmentStatus;
import com.internchain.enrollment.InternshipEnrollment;
import com.internchain.enrollment.InternshipEnrollmentRepository;
import com.internchain.exception.DuplicateResourceException;
import com.internchain.exception.InvalidStateException;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.intern.Intern;
import com.internchain.intern.InternRepository;
import com.internchain.internship.Internship;
import com.internchain.internship.InternshipRepository;
import com.internchain.util.HashUtil;
import com.internchain.util.PdfGeneratorUtil;
import com.internchain.util.QrCodeUtil;
import jakarta.transaction.Transactional;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CertificateService {
    private final CertificateRepository certificateRepository;
    private final InternshipRepository internshipRepository;
    private final InternRepository internRepository;
    private final InternshipEnrollmentRepository internshipEnrollmentRepository;
    private final BlockchainService blockchainService;
    private final CompanyRepository companyRepository;

    public CertificateService(CertificateRepository certificateRepository, InternshipRepository internshipRepository, InternRepository internRepository, InternshipEnrollmentRepository internshipEnrollmentRepository, BlockchainService blockchainService, CompanyRepository companyRepository) {
        this.certificateRepository = certificateRepository;
        this.internshipRepository = internshipRepository;
        this.internRepository = internRepository;
        this.internshipEnrollmentRepository = internshipEnrollmentRepository;
        this.blockchainService = blockchainService;
        this.companyRepository = companyRepository;
    }

    @Transactional
    public CertificateResponse issueCertificate(Long companyId, Long enrollmentId) {
        // Step 1: validate ownership + state
        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship Enrollment not found"));

        Internship internship = internshipRepository.findById(enrollment.getInternshipId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

        if(!internship.getCompanyId().equals(companyId)) {
            throw new ResourceNotFoundException("Internship Enrollment not found");
        }

        if(certificateRepository.existsByEnrollmentId(enrollmentId)) {
            throw new DuplicateResourceException("Certificate already issued for this enrollment");
        }

        if(enrollment.getStatus() != EnrollmentStatus.COMPLETED) {
            throw new InvalidStateException("Cannot issue certificate for an enrollment that is not COMPLETED");
        }

        Intern intern = internRepository.findById(enrollment.getInternId())
                .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        // Step 2: assemble snapshot data
        Certificate certificate = new Certificate();
        certificate.setEnrollmentId(enrollmentId);
        certificate.setInternName(intern.getName());
        certificate.setCompanyName(company.getCompanyName());
        certificate.setInternshipTitle(internship.getTitle());
        certificate.setDomain(internship.getDomain());
        certificate.setStartDate(internship.getStartDate());
        certificate.setEndDate(internship.getEndDate());

        // Step 3: SHA-256 hash
        String dataToHash = certificate.getInternName() + "|" + certificate.getCompanyName() + "|" +
                certificate.getInternshipTitle() + "|" + certificate.getDomain() + "|" +
                certificate.getStartDate() + "|" + certificate.getEndDate() + "|" + enrollmentId;
        String hash = HashUtil.sha256(dataToHash);
        certificate.setSha256Hash(hash);

        // Step 4: blockchain write
        String txHash = blockchainService.registerHashOnChain(hash);
        certificate.setTransactionHash(txHash);

        // Step 5: QR generation
        String qrContent = "internchain://verify?hash=" + hash;
        certificate.setQrCodeBase64(QrCodeUtil.generateQrBase64(qrContent, 300));

        // Step 6: save to DB
        Certificate saved = certificateRepository.save(certificate);

        // Step 7: update enrollment status
        enrollment.setStatus(EnrollmentStatus.CERTIFICATE_ISSUED);
        internshipEnrollmentRepository.save(enrollment);

        return new CertificateResponse(
                saved.getId(),
                saved.getEnrollmentId(),
                saved.getInternName(),
                saved.getCompanyName(),
                saved.getInternshipTitle(),
                saved.getDomain(),
                saved.getStartDate(),
                saved.getEndDate(),
                saved.getIssuedAt(),
                saved.getSha256Hash(),
                saved.getTransactionHash(),
                saved.getQrCodeBase64()
        );
    }

    public CertificateResponse getCertificate(Long enrollmentId, Authentication authentication) {
        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found"));

        boolean isCompany = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_COMPANY"));

        if (isCompany) {
            Company company = companyRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new ResourceNotFoundException("Company not found"));
            Internship internship = internshipRepository.findById(enrollment.getInternshipId())
                    .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));
            if (!internship.getCompanyId().equals(company.getId())) {
                throw new ResourceNotFoundException("Enrollment not found");
            }
        } else {
            Intern intern = internRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));
            if (!enrollment.getInternId().equals(intern.getId())) {
                throw new ResourceNotFoundException("Enrollment not found");
            }
        }

        Certificate certificate = certificateRepository.findByEnrollmentId(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found for this enrollment"));

        return new CertificateResponse(
                certificate.getId(),
                certificate.getEnrollmentId(),
                certificate.getInternName(),
                certificate.getCompanyName(),
                certificate.getInternshipTitle(),
                certificate.getDomain(),
                certificate.getStartDate(),
                certificate.getEndDate(),
                certificate.getIssuedAt(),
                certificate.getSha256Hash(),
                certificate.getTransactionHash(),
                certificate.getQrCodeBase64()
        );
    }

    public List<CertificateResponse> getAllCertificate(Long companyId) {
        List<Internship> internships = internshipRepository.findByCompanyId(companyId);

        List<InternshipEnrollment> enrollments = internships.stream()
                .flatMap(
                        internship -> internshipEnrollmentRepository.findByInternshipId(internship.getId()).stream()
                ).toList();

        List<Certificate> certificates = enrollments.stream()
                .map(
                        enrollment -> certificateRepository.findByEnrollmentId(enrollment.getId())
                )
                .filter(Optional::isPresent)
                .map(Optional::get)
                .toList();

        return certificates.stream()
                .map(
                        certificate -> new CertificateResponse(
                                certificate.getId(),
                                certificate.getEnrollmentId(),
                                certificate.getInternName(),
                                certificate.getCompanyName(),
                                certificate.getInternshipTitle(),
                                certificate.getDomain(),
                                certificate.getStartDate(),
                                certificate.getEndDate(),
                                certificate.getIssuedAt(),
                                certificate.getSha256Hash(),
                                certificate.getTransactionHash(),
                                certificate.getQrCodeBase64()
                        )
                ).toList();
    }

    public List<CertificateResponse> getMyCertificate(Authentication authentication) {
        Intern intern = internRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

        List<InternshipEnrollment> enrollments = internshipEnrollmentRepository.findByInternId(intern.getId());

        List<Certificate> certificates = enrollments.stream()
                .filter(enrollment -> enrollment.getStatus() == EnrollmentStatus.CERTIFICATE_ISSUED)
                .map(
                        enrollment -> certificateRepository.findByEnrollmentId(enrollment.getId())
                )
                .filter(Optional::isPresent)
                .map(Optional::get)
                .toList();

        return certificates.stream()
                .map(
                        certificate -> new CertificateResponse(
                                certificate.getId(),
                                certificate.getEnrollmentId(),
                                certificate.getInternName(),
                                certificate.getCompanyName(),
                                certificate.getInternshipTitle(),
                                certificate.getDomain(),
                                certificate.getStartDate(),
                                certificate.getEndDate(),
                                certificate.getIssuedAt(),
                                certificate.getSha256Hash(),
                                certificate.getTransactionHash(),
                                certificate.getQrCodeBase64()
                        )
                ).toList();
    }

    public byte[] getCertificatePdf(
            Long enrollmentId,
            Authentication authentication) {

        CertificateResponse cert =
                getCertificate(enrollmentId, authentication);

        String internName =
                escapeHtml(cert.getInternName());

        String internshipTitle =
                escapeHtml(cert.getInternshipTitle());

        String domain =
                escapeHtml(cert.getDomain());

        String companyName =
                escapeHtml(cert.getCompanyName());

        String startDate =
                escapeHtml(String.valueOf(cert.getStartDate()));

        String endDate =
                escapeHtml(String.valueOf(cert.getEndDate()));

        String hash =
                escapeHtml(cert.getSha256Hash());

        String qrCode =
                cert.getQrCodeBase64();

        String html = """
    <!DOCTYPE html>
    <html>

    <head>

        <meta charset="UTF-8"/>

        <style>

            @page {
                size: A4 landscape;
                margin: 0;
            }

            * {
                box-sizing: border-box;
            }

            body {
                margin: 0;
                padding: 0;
                background-color: #ffffff;
                font-family: Arial, Helvetica, sans-serif;
                color: #1f2937;
            }


            /* =========================================
               MAIN CERTIFICATE
               ========================================= */

            .certificate {
                width: 100%%;
                height: 100%%;

                padding: 28px;

                background-color: #ffffff;
            }


            /* =========================================
               OUTER BORDER
               ========================================= */

            .outer-border {
                width: 100%%;
                height: 100%%;

                border: 2px solid #1e3a8a;

                padding: 7px;
            }


            .inner-border {
                width: 100%%;
                height: 100%%;

                border: 1px solid #93c5fd;

                padding: 28px 45px;

                text-align: center;
            }


            /* =========================================
               BRAND
               ========================================= */

            .brand {
                font-size: 25px;
                font-weight: bold;

                color: #1d4ed8;

                letter-spacing: 1px;
            }

            .brand-subtitle {
                margin-top: 4px;

                font-size: 9px;

                color: #64748b;

                letter-spacing: 1.5px;
                text-transform: uppercase;
            }


            /* =========================================
               DIVIDER
               ========================================= */

            .divider {
                width: 80%%;

                height: 1px;

                background-color: #bfdbfe;

                margin: 15px auto;
            }


            /* =========================================
               CERTIFICATE TITLE
               ========================================= */

            .certificate-title {
                font-size: 28px;

                color: #111827;

                font-weight: bold;

                letter-spacing: 2px;

                text-transform: uppercase;
            }

            .certificate-subtitle {
                margin-top: 6px;

                font-size: 11px;

                color: #64748b;

                letter-spacing: 1px;
            }


            /* =========================================
               BODY TEXT
               ========================================= */

            .certifies {
                margin-top: 20px;

                font-size: 12px;

                color: #6b7280;
            }


            /* =========================================
               INTERN NAME
               ========================================= */

            .intern-name {
                margin-top: 7px;

                font-size: 30px;

                font-weight: bold;

                color: #111827;

                letter-spacing: 1px;
            }

            .name-line {
                width: 260px;

                height: 2px;

                background-color: #2563eb;

                margin: 8px auto 15px auto;
            }


            /* =========================================
               COMPLETION TEXT
               ========================================= */

            .completion-text {
                font-size: 12px;

                color: #4b5563;

                line-height: 1.6;
            }


            /* =========================================
               INTERNSHIP DETAILS
               ========================================= */

            .internship-title {
                margin-top: 7px;

                font-size: 19px;

                font-weight: bold;

                color: #1d4ed8;
            }

            .domain {
                margin-top: 4px;

                font-size: 11px;

                color: #64748b;

                text-transform: uppercase;

                letter-spacing: 1px;
            }

            .company {
                margin-top: 8px;

                font-size: 14px;

                font-weight: bold;

                color: #111827;
            }


            /* =========================================
               DATES
               ========================================= */

            .dates {
                margin-top: 10px;

                font-size: 10px;

                color: #6b7280;
            }

            .date-value {
                color: #374151;

                font-weight: bold;
            }


            /* =========================================
               LOWER SECTION
               ========================================= */

            .bottom-table {
                width: 100%%;

                border-collapse: collapse;

                margin-top: 20px;
            }

            .bottom-table td {
                vertical-align: middle;
            }


            /* =========================================
               QR CODE
               ========================================= */

            .qr-section {
                width: 75%%;

                text-align: left;

                padding-left: 15px;
            }

            .qr {
                width: 105px;
                height: 105px;

                border: 4px solid #ffffff;
            }

            .verify-text {
                margin-top: 5px;

                font-size: 8px;

                color: #64748b;

                text-transform: uppercase;

                letter-spacing: 0.8px;
            }


            /* =========================================
               HASH
               ========================================= */

            .hash-section {
                width: 75%%;

                text-align: left;

                padding-left: 25px;
            }

            .hash-label {
                font-size: 8px;

                color: #94a3b8;

                text-transform: uppercase;

                letter-spacing: 0.8px;
            }

            .hash {
                margin-top: 5px;

                font-size: 8px;

                color: #475569;

                word-break: break-all;

                line-height: 1.4;
            }


            /* =========================================
               FOOTER
               ========================================= */

            .footer {
                margin-top: 12px;

                padding-top: 10px;

                border-top: 1px solid #e5e7eb;

                font-size: 8px;

                color: #94a3b8;
            }

            .footer-brand {
                color: #2563eb;

                font-weight: bold;
            }

        </style>

    </head>


    <body>

        <div class="certificate">

            <div class="outer-border">

                <div class="inner-border">


                    <!-- ================================
                         BRAND
                         ================================= -->

                    <div class="brand">
                        InternChain
                    </div>

                    <div class="brand-subtitle">
                        Internship Lifecycle Management Platform
                    </div>


                    <div class="divider"></div>


                    <!-- ================================
                         TITLE
                         ================================= -->

                    <div class="certificate-title">
                        Certificate of Completion
                    </div>

                    <div class="certificate-subtitle">
                        This certificate is proudly presented to
                    </div>


                    <!-- ================================
                         INTERN
                         ================================= -->

                    <div class="certifies">
                        This certifies that
                    </div>

                    <div class="intern-name">
                        %s
                    </div>

                    <div class="name-line"></div>


                    <!-- ================================
                         INTERNSHIP
                         ================================= -->

                    <div class="completion-text">
                        has successfully completed the internship program
                    </div>

                    <div class="internship-title">
                        %s
                    </div>

                    <div class="domain">
                        %s
                    </div>

                    <div class="company">
                        at %s
                    </div>


                    <!-- ================================
                         DATES
                         ================================= -->

                   <div class="dates">
                      Internship Period:
                      <span class="date-value">%s</span>
                      —
                      <span class="date-value">%s</span>
                    </div>


                    <!-- ================================
                         QR + HASH
                         ================================= -->

                    <table class="bottom-table">

                        <tr>

                            <td class="qr-section">

                                <img
                                    class="qr"
                                    src="data:image/png;base64,%s"
                                />

                                <div class="verify-text">
                                    Scan QR code to verify certificate
                                </div>

                            </td>


                            <td class="hash-section">

                                <div class="hash-label">
                                    Certificate Verification Hash
                                </div>

                                <div class="hash">
                                    %s
                                </div>

                            </td>

                        </tr>

                    </table>


                    <!-- ================================
                         FOOTER
                         ================================= -->

                    <div class="footer">
                
                          Issued electronically by
                          <span class="footer-brand">
                              InternChain
                          </span>
    
                          •
    
                          Blockchain-backed certificate verification
                          
                    </div>

                </div>

            </div>

        </div>

    </body>

    </html>
    """.formatted(
                internName,
                internshipTitle,
                domain,
                companyName,
                startDate,
                endDate,
                qrCode,
                hash
        );

        return PdfGeneratorUtil.generateFromHtml(html);
    }

    private String escapeHtml(String value) {

        if (value == null) {
            return "";
        }

        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}
