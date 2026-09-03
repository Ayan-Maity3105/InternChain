package com.internchain.certificate;

import com.internchain.blockchain.BlockchainService;
import com.internchain.certificate.dto.CertificateResponse;
import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.enrollment.EnrollmentStatus;
import com.internchain.enrollment.InternshipEnrollment;
import com.internchain.enrollment.InternshipEnrollmentRepository;
import com.internchain.enrollment.dto.EnrollmentResponse;
import com.internchain.exception.DuplicateResourceException;
import com.internchain.exception.InvalidStateException;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.intern.Intern;
import com.internchain.intern.InternRepository;
import com.internchain.internship.Internship;
import com.internchain.internship.InternshipRepository;
import com.internchain.util.HashUtil;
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

    public List<EnrollmentResponse> getCompletedEnrollment(Long companyId) {
        List<Internship> internships = internshipRepository.findByCompanyId(companyId);

        List<InternshipEnrollment> enrollments = internships.stream()
                .flatMap(
                        internship -> internshipEnrollmentRepository.findByInternshipId(internship.getId()).stream()
                ).toList();

        return enrollments.stream()
                .filter(enrollment -> enrollment.getStatus() == EnrollmentStatus.COMPLETED)
                .filter(enrollment -> certificateRepository.existsByEnrollmentId(enrollment.getId()))
                .map(enrollment -> certificateRepository.findByEnrollmentId(enrollment.getId()))
                .filter(Optional::isPresent)
                .map(Optional::get)
                .map(
                        enrollment -> new EnrollmentResponse(
                                enrollment.getId(),
                                enrollment.getEnrollmentId(),
                                enrollment.
                        )
                )
    }
}
