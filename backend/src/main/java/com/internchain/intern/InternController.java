package com.internchain.intern;

import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.enrollment.EnrollmentService;
import com.internchain.enrollment.dto.EnrollmentResponse;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.intern.dto.InternCreateRequest;
import com.internchain.intern.dto.InternResponse;
import com.internchain.intern.dto.SetPasswordRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/intern")
public class InternController {
    private final InternService internService;
    private final CompanyRepository companyRepository;
    private final InternRepository internRepository;
    private final EnrollmentService enrollmentService;

    public InternController (InternService internService, CompanyRepository companyRepository, InternRepository internRepository, EnrollmentService enrollmentService) {
        this.internService = internService;
        this.companyRepository = companyRepository;
        this.internRepository = internRepository;
        this.enrollmentService = enrollmentService;
    }

    // Company-only: creates an intern under their own companyId (extracted from JWT, not request body)
    @PostMapping("/create")
    public ResponseEntity<InternResponse> createIntern(@Valid @RequestBody InternCreateRequest internCreateRequest, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));
        Long companyId = company.getId();
        InternResponse savedIntern = internService.createIntern(companyId, internCreateRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedIntern);
    }

    @PostMapping("/set-password")
    public ResponseEntity<String> setPassword(@Valid @RequestBody SetPasswordRequest setPasswordRequest) {
        internService.setPassword(setPasswordRequest);
        return ResponseEntity.ok("Password updated successfully");
    }

    // intern-only: view logged in  intern profile
    @GetMapping("/me")
    public ResponseEntity<InternResponse> getProfile(Authentication authentication) {
        Intern intern = internRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

        InternResponse response = new InternResponse(
                intern.getId(),
                intern.getName(),
                intern.getEmail(),
                intern.getCreatedAt()
        );

        return ResponseEntity.ok(response);
    }

    // company-role: fetch all interns for the currently logged in company
    @GetMapping()
    public ResponseEntity<List<InternResponse>> getAllInterns(Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        Long companyId = company.getId();
        List<InternResponse> interns = internService.getAllInterns(companyId);

        return ResponseEntity.ok(interns);
    }

    // company-role: fetch a particular intern
    @GetMapping("/{id}")
    public ResponseEntity<InternResponse> getIntern(@PathVariable Long id, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        InternResponse response = internService.getIntern(id, company);
        return ResponseEntity.ok(response);
    }

    // company role: fetch all the enrollment of a particular intern
    @GetMapping("/{internId}/enrollments")
    public ResponseEntity<List<EnrollmentResponse>> getEnrollmentOfIntern(@PathVariable Long internId, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        List<EnrollmentResponse> responses = enrollmentService.getEnrollmentOfIntern(internId, company.getId());

        return ResponseEntity.ok(responses);
    }
}
