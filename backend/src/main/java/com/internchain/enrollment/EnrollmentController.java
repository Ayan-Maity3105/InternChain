package com.internchain.enrollment;

import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.enrollment.dto.EnrollmentCreateRequest;
import com.internchain.enrollment.dto.EnrollmentResponse;
import com.internchain.enrollment.dto.EnrollmentStatusUpdateRequest;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.intern.Intern;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/enrollment")
public class EnrollmentController {
    private final EnrollmentService enrollmentService;
    private final CompanyRepository companyRepository;

    public EnrollmentController(EnrollmentService enrollmentService, CompanyRepository companyRepository) {
        this.enrollmentService = enrollmentService;
        this.companyRepository = companyRepository;
    }

    // company only: enroll intern into internship
    @PostMapping()
    public ResponseEntity<EnrollmentResponse> enroll(
            @Valid @RequestBody EnrollmentCreateRequest enrollmentCreateRequest,
            Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        EnrollmentResponse response = enrollmentService.enroll(enrollmentCreateRequest, company.getId());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // company role: update enrollment status
    @PatchMapping("/{enrollmentId}/status")
    public ResponseEntity<EnrollmentResponse> updateStatus(
            @PathVariable Long enrollmentId,
            @Valid @RequestBody EnrollmentStatusUpdateRequest enrollmentStatusUpdateRequest,
            Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        EnrollmentResponse response = enrollmentService.updateStatus(enrollmentId, company.getId(), enrollmentStatusUpdateRequest);

        return ResponseEntity.ok(response);
    }

    // company or intern role: get enrollment detail, ownership checked inside service based on role
    @GetMapping("/{enrollmentId}")
    public ResponseEntity<EnrollmentResponse> getEnrollment(
            @PathVariable Long enrollmentId,
            Authentication authentication) {
        EnrollmentResponse response = enrollmentService.getEnrollment(enrollmentId, authentication);
        return ResponseEntity.ok(response);
    }

    // intern only: get all enrollment listed
    @GetMapping("/me")
    public ResponseEntity<List<EnrollmentResponse>> getMyEnrollment(Authentication authentication) {
        List<EnrollmentResponse> responses = enrollmentService.getMyEnrollment(authentication);

        return ResponseEntity.ok(responses);
    }

    // company role: list all enrollment that are completed but have no certificate
    @GetMapping("/completed")
    public ResponseEntity<List<EnrollmentResponse>> getCompletedEnrollment(@RequestParam(required = false) EnrollmentStatus status, @RequestParam(required = false) Boolean certificateIssued, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        List<EnrollmentResponse> responses = enrollmentService.getCompletedEnrollment(company.getId());
        return ResponseEntity.ok(responses);
    }
}
