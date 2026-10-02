package com.internchain.certificate.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class VerificationResponse {
    private boolean verified;
    private String message;
    private CertificateResponse certificate; // null when verified == false
}