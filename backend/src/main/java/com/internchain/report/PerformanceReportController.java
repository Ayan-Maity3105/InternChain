package com.internchain.report;

import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.report.dto.PerformanceReportResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class PerformanceReportController {
    private final PerformanceReportService performanceReportService;
    private final CompanyRepository companyRepository;

    public PerformanceReportController(PerformanceReportService performanceReportService, CompanyRepository companyRepository) {
        this.performanceReportService = performanceReportService;
        this.companyRepository = companyRepository;
    }

    // company role: generate report when enrollment is completed, mentor feedback exists and no existing report
    @PostMapping("/{enrollmentId}/generate")
    public ResponseEntity<PerformanceReportResponse> generateReport(@PathVariable Long enrollmentId, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        PerformanceReportResponse response = performanceReportService.generateReport(company.getId(), enrollmentId);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // dual role: get report for an owned enrollment
    @GetMapping("/{enrollmentId}")
    public ResponseEntity<PerformanceReportResponse> getReport(@PathVariable Long enrollmentId, Authentication authentication) {
        PerformanceReportResponse response = performanceReportService.getReport(enrollmentId, authentication);
        return ResponseEntity.ok(response);
    }

    // company role: list all reports
    @GetMapping()
    public ResponseEntity<List<PerformanceReportResponse>> getAllReports(Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        List<PerformanceReportResponse> responses = performanceReportService.getAllReports(company.getId());
        return ResponseEntity.ok(responses);
    }

    // dual role: download report pdf
    @GetMapping("/{enrollmentId}/pdf")
    public ResponseEntity<byte[]> getReportPdf(@PathVariable Long enrollmentId, Authentication authentication) {
        byte[] pdfBytes = performanceReportService.getReportPdf(enrollmentId, authentication);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=performance-report.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }
}
