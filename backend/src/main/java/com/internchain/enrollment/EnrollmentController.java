package com.internchain.enrollment;

import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.enrollment.dto.EnrollmentCreateRequest;
import com.internchain.enrollment.dto.EnrollmentResponse;
import com.internchain.enrollment.dto.EnrollmentStatusUpdateRequest;
import com.internchain.exception.ResourceNotFoundException;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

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
}
