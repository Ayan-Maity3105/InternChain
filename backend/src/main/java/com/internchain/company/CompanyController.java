package com.internchain.company;

import com.internchain.company.dto.CompanyRegisterRequest;
import com.internchain.company.dto.CompanyResponse;
import com.internchain.company.dto.CompanyUpdateRequest;
import com.internchain.exception.ResourceNotFoundException;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/company")
public class CompanyController {
    private final CompanyService companyService;
    private final CompanyRepository companyRepository;

    public CompanyController(CompanyService companyService, CompanyRepository companyRepository) {
        this.companyService = companyService;
        this.companyRepository = companyRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<CompanyResponse> registerCompany(@Valid @RequestBody CompanyRegisterRequest request) {
        CompanyResponse savedCompany = companyService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedCompany);
    }

    @GetMapping("/me")
    public ResponseEntity<CompanyResponse> getCompany(Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));
        CompanyResponse companyResponse = new CompanyResponse(
                company.getId(),
                company.getCompanyName(),
                company.getEmail(),
                company.getIndustry(),
                company.getCompanySize(),
                company.getCreatedAt()
        );

        return ResponseEntity.ok(companyResponse);
    }

    @PatchMapping("/me")
    public ResponseEntity<CompanyResponse> updateCompany(@RequestBody CompanyUpdateRequest companyUpdateRequest, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        Long companyId = company.getId();
        CompanyResponse response = companyService.updateProfile(companyId, companyUpdateRequest);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }
}
