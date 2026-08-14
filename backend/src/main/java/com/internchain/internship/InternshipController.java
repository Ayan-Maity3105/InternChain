package com.internchain.internship;

import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.internship.dto.InternshipCreateRequest;
import com.internchain.internship.dto.InternshipResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/internship")
public class InternshipController {
    private final InternshipService internshipService;
    private final CompanyRepository companyRepository;

    public InternshipController(InternshipService internshipService, CompanyRepository companyRepository) {
        this.internshipService = internshipService;
        this.companyRepository = companyRepository;
    }

    @PostMapping("/create")
    public ResponseEntity<InternshipResponse> createInternship(@Valid @RequestBody InternshipCreateRequest internshipCreateRequest, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        Long companyId = company.getId();
        InternshipResponse response = internshipService.createInternship(internshipCreateRequest, companyId);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
