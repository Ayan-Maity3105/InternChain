package com.internchain.certificate.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class CertificateResponse {
    private Long id;
    private Long enrollmentId;
    private String internName;
    private String companyName;
    private String internshipTitle;
    private String domain;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDateTime issuedAt;
    private String sha256Hash;
    private String transactionHash;
    private String qrCodeBase64;
}