package com.internchain.feedback;

import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.feedback.dto.MentorFeedbackRequest;
import com.internchain.feedback.dto.MentorFeedbackResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/feedback")
public class MentorFeedbackController {
    private final MentorFeedbackService mentorFeedbackService;
    private final CompanyRepository companyRepository;

    public MentorFeedbackController(MentorFeedbackService mentorFeedbackService, CompanyRepository companyRepository) {
        this.mentorFeedbackService = mentorFeedbackService;
        this.companyRepository = companyRepository;
    }

    // company role: give feedback to a particular enrollment
    @PostMapping("/{enrollmentId}")
    public ResponseEntity<MentorFeedbackResponse> submitFeedback(@PathVariable Long enrollmentId, @Valid @RequestBody MentorFeedbackRequest mentorFeedbackRequest, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        MentorFeedbackResponse response = mentorFeedbackService.submitFeedback(company.getId(), enrollmentId, mentorFeedbackRequest);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // dual role: get feedback for an enrollment
    @GetMapping("/{enrollmentId}")
    public ResponseEntity<MentorFeedbackResponse> getFeedback(@PathVariable Long enrollmentId, Authentication authentication) {
        MentorFeedbackResponse response = mentorFeedbackService.getFeedback(enrollmentId, authentication);

        return ResponseEntity.ok(response);
    }
}
