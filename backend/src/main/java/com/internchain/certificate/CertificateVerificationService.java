package com.internchain.certificate;

import com.internchain.audit.AuditLog;
import com.internchain.audit.AuditLogRepository;
import com.internchain.audit.AuditResult;
import com.internchain.audit.dto.AuditLogResponse;
import com.internchain.blockchain.BlockchainService;
import com.internchain.certificate.dto.CertificateResponse;
import com.internchain.certificate.dto.VerificationResponse;
import com.internchain.enrollment.InternshipEnrollment;
import com.internchain.enrollment.InternshipEnrollmentRepository;
import com.internchain.intern.InternRepository;
import com.internchain.internship.Internship;
import com.internchain.internship.InternshipRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CertificateVerificationService {
    private final BlockchainService blockchainService;
    private final CertificateRepository certificateRepository;
    private final AuditLogRepository auditLogRepository;
    private final InternshipRepository internshipRepository;
    private final InternshipEnrollmentRepository internshipEnrollmentRepository;

    public CertificateVerificationService(
            BlockchainService blockchainService,
            CertificateRepository certificateRepository,
            AuditLogRepository auditLogRepository, InternshipRepository internshipRepository,
            InternshipEnrollmentRepository internshipEnrollmentRepository) {
        this.blockchainService = blockchainService;
        this.certificateRepository = certificateRepository;
        this.auditLogRepository = auditLogRepository;
        this.internshipRepository = internshipRepository;
        this.internshipEnrollmentRepository = internshipEnrollmentRepository;
    }

    public VerificationResponse verify(String hash, String scannerIp, String userAgent, String clientPlatform) {
        System.out.println("UA: " + userAgent);
        String deviceType = detectDeviceType(userAgent, clientPlatform);

        boolean onChain = blockchainService.verifyHashOnChain(hash);

        if (!onChain) {
            logAttempt(null, scannerIp, deviceType, AuditResult.FAILED);
            return new VerificationResponse(false, "Certificate not found on blockchain", null);
        }

        Optional<Certificate> certOpt = certificateRepository.findBySha256Hash(hash);

        if (certOpt.isEmpty()) {
            logAttempt(null, scannerIp, deviceType, AuditResult.MISMATCH);
            return new VerificationResponse(false, "Hash verified on-chain but no matching record found", null);
        }

        Certificate cert = certOpt.get();
        logAttempt(cert.getId(), scannerIp, deviceType, AuditResult.SUCCESS);

        CertificateResponse certResponse = new CertificateResponse(
                cert.getId(), cert.getEnrollmentId(), cert.getInternName(), cert.getCompanyName(),
                cert.getInternshipTitle(), cert.getDomain(), cert.getStartDate(), cert.getEndDate(),
                cert.getIssuedAt(), cert.getSha256Hash(), cert.getTransactionHash(), cert.getQrCodeBase64()
        );

        return new VerificationResponse(true, "Certificate verified successfully", certResponse);
    }

    private void logAttempt(Long certificateId, String scannerIp, String deviceType, AuditResult result) {
        AuditLog log = new AuditLog();
        log.setCertificateId(certificateId);
        log.setScannerIp(scannerIp);
        log.setDeviceType(deviceType);
        log.setResult(result);
        auditLogRepository.save(log);
    }

    public List<AuditLogResponse> getAuditLogs(Long companyId) {
        List<Internship> internships = internshipRepository.findByCompanyId(companyId);

        List<InternshipEnrollment> enrollments = internships.stream()
                .flatMap(internship -> internshipEnrollmentRepository.findByInternshipId(internship.getId()).stream())
                .toList();

        List<Certificate> certificates = enrollments.stream()
                .map(enrollment -> certificateRepository.findByEnrollmentId(enrollment.getId()))
                .filter(Optional::isPresent)
                .map(Optional::get)
                .toList();

        return certificates.stream()
                .flatMap(certificate -> auditLogRepository.findByCertificateId(certificate.getId()).stream())
                .map(log -> new AuditLogResponse(
                        log.getId(), log.getCertificateId(), log.getScannedAt(),
                        log.getScannerIp(), log.getDeviceType(), log.getResult()
                ))
                .toList();
    }

    private String detectDeviceType(String userAgent, String clientPlatform) {
        // our own apps state their platform explicitly
        String platform = clientPlatform == null ? "" : clientPlatform.trim().toLowerCase();
        if (platform.equals("android") || platform.equals("ios")) return "Mobile";
        if (!platform.isEmpty()) return "Desktop";

        if (userAgent == null) return "Desktop";
        String ua = userAgent.toLowerCase();
        boolean mobile = ua.contains("mobi") || ua.contains("android")
                || ua.contains("iphone") || ua.contains("ipad") || ua.contains("ipod");
        return mobile ? "Mobile" : "Desktop";
    }
}