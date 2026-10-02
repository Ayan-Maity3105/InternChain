package com.internchain.feedback;

import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.enrollment.EnrollmentStatus;
import com.internchain.enrollment.InternshipEnrollment;
import com.internchain.enrollment.InternshipEnrollmentRepository;
import com.internchain.exception.DuplicateResourceException;
import com.internchain.exception.InvalidStateException;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.feedback.dto.MentorFeedbackRequest;
import com.internchain.feedback.dto.MentorFeedbackResponse;
import com.internchain.intern.Intern;
import com.internchain.intern.InternRepository;
import com.internchain.internship.Internship;
import com.internchain.internship.InternshipRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class MentorFeedbackService {
    private final MentorFeedbackRepository mentorFeedbackRepository;
    private final InternRepository internRepository;
    private final InternshipRepository internshipRepository;
    private final InternshipEnrollmentRepository internshipEnrollmentRepository;
    private final CompanyRepository companyRepository;

    public MentorFeedbackService(MentorFeedbackRepository mentorFeedbackRepository, InternRepository internRepository, InternshipRepository internshipRepository, InternshipEnrollmentRepository internshipEnrollmentRepository, CompanyRepository companyRepository) {
        this.mentorFeedbackRepository = mentorFeedbackRepository;
        this.internRepository = internRepository;
        this.internshipRepository = internshipRepository;
        this.internshipEnrollmentRepository = internshipEnrollmentRepository;
        this.companyRepository = companyRepository;
    }

    public MentorFeedbackResponse submitFeedback(Long companyId, Long enrollmentId, MentorFeedbackRequest request) {
        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship Enrollment not found"));

        Internship internship = internshipRepository.findById(enrollment.getInternshipId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

        if(!internship.getCompanyId().equals(companyId)) {
            throw new ResourceNotFoundException("Enrollment not found");
        }

        if(mentorFeedbackRepository.existsByEnrollmentId(enrollmentId)) {
            throw new DuplicateResourceException("Mentor's feedback for this Enrollment already exists");
        }

        if (enrollment.getStatus() != EnrollmentStatus.COMPLETED
                && enrollment.getStatus() != EnrollmentStatus.CERTIFICATE_ISSUED) {
            throw new InvalidStateException("Cannot submit feedback for Enrollment that is not completed");
        }

        MentorFeedback feedback = new MentorFeedback();
        feedback.setEnrollmentId(enrollmentId);
        feedback.setTechnicalSkills(request.getTechnicalSkills());
        feedback.setTaskQuality(request.getTaskQuality());
        feedback.setCommunication(request.getCommunication());
        feedback.setProblemSolving(request.getProblemSolving());
        feedback.setPunctuality(request.getPunctuality());
        feedback.setTeamCollaboration(request.getTeamCollaboration());
        feedback.setLearningAttitude(request.getLearningAttitude());
        feedback.setOverallComment(request.getOverallComment());
        feedback.setMentorName(request.getMentorName());
        feedback.setMentorEmail(request.getMentorEmail());

        MentorFeedback saved = mentorFeedbackRepository.save(feedback);

        return new MentorFeedbackResponse(
                saved.getId(),
                saved.getEnrollmentId(),
                saved.getTechnicalSkills(),
                saved.getTaskQuality(),
                saved.getCommunication(),
                saved.getProblemSolving(),
                saved.getPunctuality(),
                saved.getTeamCollaboration(),
                saved.getLearningAttitude(),
                saved.getOverallComment(),
                saved.getMentorName(),
                saved.getMentorEmail(),
                saved.getSubmittedAt()
        );
    }

    public MentorFeedbackResponse getFeedback(Long enrollmentId, Authentication authentication) {
        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship Enrollment not found"));

        boolean isCompany = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_COMPANY"));

        if(isCompany) {
            Company company = companyRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

            Internship internship = internshipRepository.findById(enrollment.getInternshipId())
                    .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

            if(!internship.getCompanyId().equals(company.getId())) {
                throw new ResourceNotFoundException("Internship Enrollment not found");
            }
        }
        else {
            Intern intern = internRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

            if(!enrollment.getInternId().equals(intern.getId())) {
                throw new ResourceNotFoundException("Internship Enrollment not found");
            }
        }

        MentorFeedback feedback = mentorFeedbackRepository.findByEnrollmentId(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Mentor feedback not found for this Enrollment"));

        return new MentorFeedbackResponse(
                feedback.getId(),
                feedback.getEnrollmentId(),
                feedback.getTechnicalSkills(),
                feedback.getTaskQuality(),
                feedback.getCommunication(),
                feedback.getProblemSolving(),
                feedback.getPunctuality(),
                feedback.getTeamCollaboration(),
                feedback.getLearningAttitude(),
                feedback.getOverallComment(),
                feedback.getMentorName(),
                feedback.getMentorEmail(),
                feedback.getSubmittedAt()
        );
    }
}
