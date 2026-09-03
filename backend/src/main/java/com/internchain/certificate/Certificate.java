package com.internchain.certificate;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.w3c.dom.Text;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "certificates")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Certificate {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private Long enrollmentId;

    @Column(nullable = false)
    private String internName;

    @Column(nullable = false)
    private String companyName;

    @Column(nullable = false)
    private String internshipTitle;

    @Column(nullable = false)
    private String domain;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @Column(nullable = false, updatable = false)
    private LocalDateTime issuedAt;

    @Column(nullable = false, unique = true)
    private String sha256Hash;

    @Column(nullable = false)
    private String transactionHash;

    @Lob
    @Column(nullable = false)
    private String qrCodeBase64;

    @PrePersist
    protected void onCreate() {
        this.issuedAt = LocalDateTime.now();
    }
}
