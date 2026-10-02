package com.internchain.report;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.enrollment.EnrollmentService;
import com.internchain.enrollment.EnrollmentStatus;
import com.internchain.enrollment.InternshipEnrollment;
import com.internchain.enrollment.InternshipEnrollmentRepository;
import com.internchain.enrollment.dto.EnrollmentResponse;
import com.internchain.exception.DuplicateResourceException;
import com.internchain.exception.InvalidStateException;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.feedback.MentorFeedback;
import com.internchain.feedback.MentorFeedbackRepository;
import com.internchain.intern.Intern;
import com.internchain.intern.InternRepository;
import com.internchain.intern.InternService;
import com.internchain.intern.dto.InternResponse;
import com.internchain.internship.Internship;
import com.internchain.internship.InternshipRepository;
import com.internchain.internship.InternshipService;
import com.internchain.report.dto.PerformanceReportResponse;
import com.internchain.task.Task;
import com.internchain.task.TaskRepository;
import com.internchain.util.PdfGeneratorUtil;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@Service
public class PerformanceReportService {
    private final PerformanceReportRepository performanceReportRepository;
    private final AiAnalysisService aiAnalysisService;
    private final InternshipEnrollmentRepository internshipEnrollmentRepository;
    private final InternshipRepository internshipRepository;
    private final MentorFeedbackRepository mentorFeedbackRepository;
    private final TaskRepository taskRepository;
    private final ObjectMapper objectMapper;
    private final CompanyRepository companyRepository;
    private final InternRepository internRepository;
    private final EnrollmentService enrollmentService;

    public PerformanceReportService(
            PerformanceReportRepository performanceReportRepository,
            AiAnalysisService aiAnalysisService,
            InternshipEnrollmentRepository internshipEnrollmentRepository,
            InternshipRepository internshipRepository,
            MentorFeedbackRepository mentorFeedbackRepository,
            TaskRepository taskRepository,
            ObjectMapper objectMapper,
            CompanyRepository companyRepository,
            InternRepository internRepository,
            EnrollmentService enrollmentService) {
        this.performanceReportRepository = performanceReportRepository;
        this.aiAnalysisService = aiAnalysisService;
        this.internshipEnrollmentRepository = internshipEnrollmentRepository;
        this.internshipRepository = internshipRepository;
        this.mentorFeedbackRepository = mentorFeedbackRepository;
        this.taskRepository = taskRepository;
        this.objectMapper = objectMapper;
        this.companyRepository = companyRepository;
        this.internRepository = internRepository;
        this.enrollmentService = enrollmentService;
    }

    public PerformanceReportResponse generateReport(Long companyId, Long enrollmentId) {
        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship Enrollment not found"));

        Internship internship = internshipRepository.findById(enrollment.getInternshipId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

        if (!internship.getCompanyId().equals(companyId)) {
            throw new ResourceNotFoundException("Internship Enrollment not found");
        }

        if ((enrollment.getStatus() != EnrollmentStatus.COMPLETED) && (enrollment.getStatus() != EnrollmentStatus.CERTIFICATE_ISSUED)) {
            throw new InvalidStateException("Cannot generate report for Enrollment that is not completed yet.");
        }

        if (!mentorFeedbackRepository.existsByEnrollmentId(enrollmentId)) {
            throw new ResourceNotFoundException("Mentor's feedback for this Enrollment doesn't exist");
        }

        if (performanceReportRepository.existsByEnrollmentId(enrollmentId)) {
            throw new DuplicateResourceException("Performance Report already exists for this Enrollment");
        }

        MentorFeedback feedback = mentorFeedbackRepository.findByEnrollmentId(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Mentor's Feedback not found"));

        List<Task> tasks = taskRepository.findByEnrollmentId(enrollmentId);

        AiAnalysisResult result = aiAnalysisService.generateAnalysis(feedback, tasks);

        PerformanceReport report = new PerformanceReport();
        report.setEnrollmentId(enrollmentId);
        report.setReadinessScore(result.getReadinessScore());
        report.setCategory(ReportCategory.valueOf(result.getCategory()));
        report.setSummary(result.getSummary());

        try {
            report.setStrengths(objectMapper.writeValueAsString(result.getStrengths()));
            report.setImprovements(objectMapper.writeValueAsString(result.getImprovements()));
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize AI analysis result: " + e.getMessage(), e);
        }

        PerformanceReport saved = performanceReportRepository.save(report);

        return new PerformanceReportResponse(
                saved.getId(), saved.getEnrollmentId(), saved.getReadinessScore(), saved.getCategory(),
                saved.getStrengths(), saved.getImprovements(), saved.getSummary(), saved.getGeneratedAt()
        );
    }

    public PerformanceReportResponse getReport(Long enrollmentId, Authentication authentication) {
        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship Enrollment not found"));

        boolean isCompany = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_COMPANY"));

        if (isCompany) {
            Company company = companyRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

            Internship internship = internshipRepository.findById(enrollment.getInternshipId())
                    .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

            if (!internship.getCompanyId().equals(company.getId())) {
                throw new ResourceNotFoundException("Internship Enrollment not found");
            }
        } else {
            Intern intern = internRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

            if (!intern.getId().equals(enrollment.getInternId())) {
                throw new ResourceNotFoundException("Internship Enrollment not found");
            }
        }

        PerformanceReport report = performanceReportRepository.findByEnrollmentId(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Performance report not found"));

        return new PerformanceReportResponse(
                report.getId(),
                report.getEnrollmentId(),
                report.getReadinessScore(),
                report.getCategory(),
                report.getStrengths(),
                report.getImprovements(),
                report.getSummary(),
                report.getGeneratedAt()
        );
    }

    public List<PerformanceReportResponse> getAllReports(Long companyId) {
        List<Internship> internships = internshipRepository.findByCompanyId(companyId);

        List<InternshipEnrollment> enrollments = internships.stream()
                .flatMap(
                        internship -> internshipEnrollmentRepository.findByInternshipId(internship.getId()).stream()
                ).toList();

        List<PerformanceReport> reports = enrollments.stream()
                .map(enrollment -> performanceReportRepository.findByEnrollmentId(enrollment.getId()))
                .filter(Optional::isPresent)
                .map(Optional::get)
                .toList();

        return reports.stream()
                .map(
                        report -> new PerformanceReportResponse(
                                report.getId(),
                                report.getEnrollmentId(),
                                report.getReadinessScore(),
                                report.getCategory(),
                                report.getStrengths(),
                                report.getImprovements(),
                                report.getSummary(),
                                report.getGeneratedAt()
                        )
                ).toList();
    }

    public byte[] getReportPdf(Long enrollmentId, Authentication authentication) {
        PerformanceReportResponse report = getReport(enrollmentId, authentication);
        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship Enrollment not found"));
        Intern intern = internRepository.findById(enrollment.getInternId())
                .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));
        Internship internship = internshipRepository.findById(enrollment.getInternshipId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

        List<String> strengthsList = null;
        List<String> improvementsList = null;
        try {
            strengthsList = objectMapper.readValue(report.getStrengths(), new TypeReference<List<String>>() {});
            improvementsList = objectMapper.readValue(report.getImprovements(), new TypeReference<List<String>>() {});
        } catch (JsonProcessingException e) {
            throw new RuntimeException(e);
        }

        String strengthsHtml = buildBulletList(strengthsList);
        String improvementsHtml = buildBulletList(improvementsList);

        DateTimeFormatter formatter =
                DateTimeFormatter.ofPattern("dd MMMM yyyy, hh:mm a");

        String generatedDate =
                report.getGeneratedAt().format(formatter);

        String internName = escapeHtml(intern.getName());
        String internshipTitle = escapeHtml(internship.getTitle());
        String domain = escapeHtml(internship.getDomain());
        String summary = escapeHtml(report.getSummary());
        String category = escapeHtml(report.getCategory().toString());

        String html = """
        <!DOCTYPE html>
        <html>
        <head>
        <meta charset="UTF-8" />

        <style>

        @page {
            size: A4;
            margin: 0;
        }

        body {
            margin: 0;
            padding: 0;
            font-family: Arial, Helvetica, sans-serif;
            background-color: #f3f4f6;
            color: #1f2937;
        }

        .page {
            width: 100%%;
            background-color: #ffffff;
        }

        .header {
            background-color: #111827;
            padding: 30px 42px;
            color: white;
        }

        .logo {
            font-size: 28px;
            font-weight: bold;
            color: #60a5fa;
        }

        .logo-subtitle {
            font-size: 10px;
            color: #9ca3af;
            margin-top: 4px;
        }

        .header-line {
            height: 1px;
            background-color: #374151;
            margin-top: 22px;
        }

        .header-title {
            font-size: 24px;
            font-weight: bold;
            margin-top: 22px;
        }

        .header-description {
            font-size: 11px;
            color: #d1d5db;
            margin-top: 6px;
        }

        .content {
            padding: 32px 42px;
        }

        .section {
            margin-bottom: 28px;
        }

        .section-title {
            font-size: 13px;
            font-weight: bold;
            color: #111827;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            border-left: 4px solid #2563eb;
            padding-left: 10px;
            margin-bottom: 14px;
        }

        .info-card {
            border: 1px solid #e5e7eb;
            background-color: #f9fafb;
            padding: 18px;
        }

        .info-table {
            width: 100%%;
            border-collapse: collapse;
        }

        .info-table td {
            padding: 8px;
            vertical-align: top;
        }

        .info-label {
            font-size: 9px;
            color: #6b7280;
            text-transform: uppercase;
            font-weight: bold;
        }

        .info-value {
            font-size: 13px;
            color: #111827;
            font-weight: bold;
            padding-top: 3px;
        }

        .score-card {
            border: 1px solid #bfdbfe;
            background-color: #eff6ff;
            padding: 28px;
            text-align: center;
        }

        .score-label {
            font-size: 10px;
            color: #64748b;
            text-transform: uppercase;
            font-weight: bold;
            letter-spacing: 1px;
        }

        .score {
            font-size: 54px;
            font-weight: bold;
            color: #2563eb;
            margin-top: 6px;
        }

        .score-max {
            font-size: 16px;
            color: #64748b;
        }

        .category {
            display: inline-block;
            margin-top: 8px;
            padding: 7px 18px;
            background-color: #2563eb;
            color: white;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
        }

        .summary {
            border: 1px solid #e5e7eb;
            background-color: #ffffff;
            padding: 18px;
            font-size: 12px;
            line-height: 1.7;
            color: #4b5563;
        }

        .two-column {
            width: 100%%;
            border-collapse: collapse;
        }

        .two-column td {
            width: 50%%;
            vertical-align: top;
        }

        .strength-container {
            margin-right: 8px;
            border: 1px solid #bbf7d0;
            background-color: #f0fdf4;
            padding: 16px;
        }

        .improvement-container {
            margin-left: 8px;
            border: 1px solid #fed7aa;
            background-color: #fff7ed;
            padding: 16px;
        }

        .strength-title {
            color: #15803d;
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 12px;
        }

        .improvement-title {
            color: #c2410c;
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 12px;
        }

        .bullet {
            background-color: #ffffff;
            border: 1px solid #e5e7eb;
            padding: 7px 9px;
            margin-bottom: 7px;
            font-size: 10px;
            color: #374151;
        }

        .footer {
            border-top: 1px solid #e5e7eb;
            background-color: #f9fafb;
            padding: 18px 42px;
            text-align: center;
        }

        .footer-brand {
            font-size: 12px;
            font-weight: bold;
            color: #2563eb;
        }

        .footer-description {
            font-size: 9px;
            color: #9ca3af;
            margin-top: 4px;
        }

        .footer-date {
            font-size: 9px;
            color: #6b7280;
            margin-top: 8px;
        }

        </style>
        </head>

        <body>

    <div class="page">

        <div class="header">
    
            <div class="logo">
                InternChain
            </div>
    
            <div class="logo-subtitle">
                Internship Lifecycle Management Platform
            </div>
    
            <div class="header-line"></div>
    
            <div class="header-title">
                Performance Report
            </div>
    
            <div class="header-description">
                Internship Performance &amp; Readiness Assessment
        </div>

    </div>


    <div class="content">

        <div class="section">

            <div class="section-title">
                Internship Information
            </div>

            <div class="info-card">

                <table class="info-table">

                    <tr>

                        <td>
                            <div class="info-label">
                                Intern Name
                            </div>

                            <div class="info-value">
                                %s
                            </div>
                        </td>

                        <td>
                            <div class="info-label">
                                Internship
                            </div>

                            <div class="info-value">
                                %s
                            </div>
                        </td>

                    </tr>

                    <tr>

                        <td>
                            <div class="info-label">
                                Domain
                            </div>

                            <div class="info-value">
                                %s
                            </div>
                        </td>

                        <td>
                            <div class="info-label">
                                Report Date
                            </div>

                            <div class="info-value">
                                %s
                            </div>
                        </td>

                    </tr>

                </table>

            </div>

        </div>


        <div class="section">

            <div class="section-title">
                Performance Overview
            </div>

            <div class="score-card">

                <div class="score-label">
                    Overall Readiness Score
                </div>

                <div class="score">
                    %d
                    <span class="score-max">
                        / 100
                    </span>
                </div>

                <div class="category">
                    %s
                </div>

            </div>

        </div>


        <div class="section">

            <div class="section-title">
                Performance Summary
            </div>

            <div class="summary">
                %s
            </div>

        </div>


        <div class="section">

            <div class="section-title">
                Development Assessment
            </div>

            <table class="two-column">

                <tr>

                    <td>

                        <div class="strength-container">

                            <div class="strength-title">
                                ✓ Strengths
                            </div>

                            %s

                        </div>

                    </td>

                    <td>

                        <div class="improvement-container">

                            <div class="improvement-title">
                                ! Areas for Improvement
                            </div>

                            %s

                        </div>

                    </td>

                </tr>

            </table>

        </div>

    </div>


    <div class="footer">

        <div class="footer-brand">
            InternChain
        </div>

        <div class="footer-description">
            AI-Powered Internship Management &amp; Performance Analytics
        </div>

        <div class="footer-date">
            Report generated on %s
        </div>

    </div>

    </div>

    </body>
    </html>
    """.formatted(
                internName,
                internshipTitle,
                domain,
                generatedDate,
                report.getReadinessScore(),
                category,
                summary,
                strengthsHtml,
                improvementsHtml,
                generatedDate
        );

        return PdfGeneratorUtil.generateFromHtml(html);
    }

    private String buildBulletList(List<String> items) {

        if (items == null || items.isEmpty()) {
            return """
            <div class="bullet">
                No data available.
            </div>
        """;
        }

        StringBuilder html = new StringBuilder();

        for (String item : items) {

            html.append("""
            <div class="bullet">
                • %s
            </div>
        """.formatted(escapeHtml(item)));
        }

        return html.toString();
    }

    private String escapeHtml(String value) {
        if (value == null) {
            return "";
        }

        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}