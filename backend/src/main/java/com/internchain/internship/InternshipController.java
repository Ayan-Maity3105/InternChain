package com.internchain.internship;

import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.enrollment.EnrollmentService;
import com.internchain.enrollment.dto.EnrollmentResponse;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.intern.Intern;
import com.internchain.intern.InternRepository;
import com.internchain.internship.dto.InternshipCreateRequest;
import com.internchain.internship.dto.InternshipDetailResponse;
import com.internchain.internship.dto.InternshipResponse;
import com.internchain.internship.dto.InternshipStatusUpdateRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/internship")
public class InternshipController {
    private final InternshipService internshipService;
    private final CompanyRepository companyRepository;
    private final EnrollmentService enrollmentService;
    private final InternRepository internRepository;

    public InternshipController(InternshipService internshipService, CompanyRepository companyRepository, EnrollmentService enrollmentService, InternRepository internRepository) {
        this.internshipService = internshipService;
        this.companyRepository = companyRepository;
        this.enrollmentService = enrollmentService;
        this.internRepository = internRepository;
    }

    // create internship
    @PostMapping("/create")
    public ResponseEntity<InternshipResponse> createInternship(@Valid @RequestBody InternshipCreateRequest internshipCreateRequest, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        Long companyId = company.getId();
        InternshipResponse response = internshipService.createInternship(internshipCreateRequest, companyId);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // fetch all internships for currently logged in company
    @GetMapping()
    public ResponseEntity<List<InternshipResponse>> getAllInternships(Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        List<InternshipResponse> response = internshipService.getAllInternship(company.getId());

        return ResponseEntity.ok(response);
    }

    // get particular internship detail
    @GetMapping("/{internshipId}")
    public ResponseEntity<InternshipResponse> getInternship(@PathVariable Long internshipId, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        InternshipResponse response = internshipService.getInternship(internshipId, company.getId());

        return ResponseEntity.ok(response);
    }

    // update internship status
    @PatchMapping("/{internshipId}/status")
    public ResponseEntity<InternshipResponse> updateStatus(@PathVariable Long internshipId, @Valid @RequestBody InternshipStatusUpdateRequest internshipStatusUpdateRequest, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        InternshipResponse response = internshipService.updateStatus(internshipId, company.getId(), internshipStatusUpdateRequest);
        return ResponseEntity.ok(response);
    }

    // company-role: view enrollments under specific internship
    @GetMapping("/{internshipId}/enrollments")
    public ResponseEntity<List<EnrollmentResponse>> getAllEnrollment(@PathVariable Long internshipId, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        List<EnrollmentResponse> response = enrollmentService.getAllEnrollment(internshipId, company.getId());

        return ResponseEntity.ok(response);
    }

    // intern role: get internship detail for an internship they're enrolled in
    @GetMapping("/{internshipId}/detail")
    public ResponseEntity<InternshipDetailResponse> getInternshipDetailForIntern(
            @PathVariable Long internshipId, Authentication authentication) {
        Intern intern = internRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

        InternshipDetailResponse response = internshipService.getInternshipDetailForIntern(internshipId, intern.getId());
        return ResponseEntity.ok(response);
    }
}
