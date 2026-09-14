package com.internchain.audit.dto;

import com.internchain.audit.AuditResult;
import lombok.AllArgsConstructor;
import lombok.Getter;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class AuditLogResponse {
    private Long id;
    private Long certificateId;
    private LocalDateTime scannedAt;
    private String scannerIp;
    private String deviceType;
    private AuditResult result;
}