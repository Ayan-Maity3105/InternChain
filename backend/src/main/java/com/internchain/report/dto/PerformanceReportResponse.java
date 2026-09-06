package com.internchain.report.dto;

import com.internchain.report.ReportCategory;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class PerformanceReportResponse {
    private Long id;
    private Long enrollmentId;
    private Integer readinessScore;
    private ReportCategory category;
    private String strengths;
    private String improvements;
    private String summary;
    private LocalDateTime generatedAt;
}
