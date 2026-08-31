package com.internchain.report;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.enrollment.EnrollmentStatus;
import com.internchain.enrollment.InternshipEnrollment;
import com.internchain.enrollment.InternshipEnrollmentRepository;
import com.internchain.exception.DuplicateResourceException;
import com.internchain.exception.InvalidStateException;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.feedback.MentorFeedback;
import com.internchain.feedback.MentorFeedbackRepository;
import com.internchain.intern.Intern;
import com.internchain.intern.InternRepository;
import com.internchain.internship.Internship;
import com.internchain.internship.InternshipRepository;
import com.internchain.report.dto.PerformanceReportResponse;
import com.internchain.task.Task;
import com.internchain.task.TaskRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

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

    public PerformanceReportService(
            PerformanceReportRepository performanceReportRepository,
            AiAnalysisService aiAnalysisService,
            InternshipEnrollmentRepository internshipEnrollmentRepository,
            InternshipRepository internshipRepository,
            MentorFeedbackRepository mentorFeedbackRepository,
            TaskRepository taskRepository,
            ObjectMapper objectMapper,
            CompanyRepository companyRepository,
            InternRepository internRepository) {
        this.performanceReportRepository = performanceReportRepository;
        this.aiAnalysisService = aiAnalysisService;
        this.internshipEnrollmentRepository = internshipEnrollmentRepository;
        this.internshipRepository = internshipRepository;
        this.mentorFeedbackRepository = mentorFeedbackRepository;
        this.taskRepository = taskRepository;
        this.objectMapper = objectMapper;
        this.companyRepository = companyRepository;
        this.internRepository = internRepository;
    }

    public PerformanceReportResponse generateReport(Long companyId, Long enrollmentId) {
        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship Enrollment not found"));

        Internship internship = internshipRepository.findById(enrollment.getInternshipId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

        if (!internship.getCompanyId().equals(companyId)) {
            throw new ResourceNotFoundException("Internship Enrollment not found");
        }

        if (enrollment.getStatus() != EnrollmentStatus.COMPLETED) {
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
}