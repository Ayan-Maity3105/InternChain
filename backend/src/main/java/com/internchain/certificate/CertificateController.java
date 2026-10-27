package com.internchain.certificate;

import com.internchain.audit.AuditLog;
import com.internchain.audit.dto.AuditLogResponse;
import com.internchain.certificate.dto.CertificateResponse;
import com.internchain.certificate.dto.VerificationResponse;
import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.intern.Intern;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/certificate")
public class CertificateController {
    private final CertificateService certificateService;
    private final CompanyRepository companyRepository;
    private final CertificateVerificationService certificateVerificationService;

    public CertificateController(CertificateService certificateService, CompanyRepository companyRepository, CertificateVerificationService certificateVerificationService) {
        this.certificateService = certificateService;
        this.companyRepository = companyRepository;
        this.certificateVerificationService = certificateVerificationService;
    }

    // company role: issues certificate on enrollment completion
    @PostMapping("/{enrollmentId}/issue")
    public ResponseEntity<CertificateResponse> issueCertificate(@PathVariable Long enrollmentId, Authentication authentication) {
        Company comapny = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        CertificateResponse response = certificateService.issueCertificate(comapny.getId(), enrollmentId);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // dual role: get certificate details
    @GetMapping("/{enrollmentId}")
    public ResponseEntity<CertificateResponse> getCertificate(@PathVariable Long enrollmentId, Authentication authentication) {
        CertificateResponse response = certificateService.getCertificate(enrollmentId, authentication);
        return ResponseEntity.ok(response);
    }

    // company role: list all certificates
    @GetMapping()
    public ResponseEntity<List<CertificateResponse>> getAllCertificate(Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        List<CertificateResponse> responses = certificateService.getAllCertificate(company.getId());
        return ResponseEntity.ok(responses);
    }

    // intern role: list all certificate completed
    @GetMapping("/me")
    public ResponseEntity<List<CertificateResponse>> getMyCertificate(Authentication authentication) {
        List<CertificateResponse> responses = certificateService.getMyCertificate(authentication);
        return ResponseEntity.ok(responses);
    }

    // dual role: download certificate pdf
    @GetMapping("/{enrollmentId}/pdf")
    public ResponseEntity<byte[]> getCertificatePdf(@PathVariable Long enrollmentId, Authentication authentication) {
        byte[] pdfBytes = certificateService.getCertificatePdf(enrollmentId, authentication);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=certificate.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    // no auth: verify certificate and log it
    @GetMapping("/verify")
    public ResponseEntity<VerificationResponse> verify(
            @RequestParam String hash,
            @RequestHeader(value = "X-Client-Platform", required = false) String clientPlatform,
            HttpServletRequest request) {
        String scannerIp = request.getRemoteAddr();
        String userAgent = request.getHeader("User-Agent");
        VerificationResponse response =
                certificateVerificationService.verify(hash, scannerIp, userAgent, clientPlatform);
        return ResponseEntity.ok(response);
    }

    // company role: list all audits
    @GetMapping("/audit-logs")
    public ResponseEntity<List<AuditLogResponse>> getAuditLogs(Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        List<AuditLogResponse> responses = certificateVerificationService.getAuditLogs(company.getId());
        return ResponseEntity.ok(responses);
    }
}
