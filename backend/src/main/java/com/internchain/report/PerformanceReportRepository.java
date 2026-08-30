package com.internchain.report;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PerformanceReportRepository extends JpaRepository<PerformanceReport, Long> {
    Optional<PerformanceReport> findByEnrollmentId(Long enrollmentId);

    boolean existsByEnrollmentId(Long enrollmentId);
}
