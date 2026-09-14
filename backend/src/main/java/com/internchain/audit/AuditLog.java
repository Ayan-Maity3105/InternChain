package com.internchain.audit;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class AuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = true)
    private Long certificateId;

    private LocalDateTime scannedAt;

    private String ScannerIp;

    private String deviceType;

    @Enumerated(EnumType.STRING)
    private AuditResult result;

    @PrePersist
    protected  void onCreate() {
        scannedAt = LocalDateTime.now();
    }
}
