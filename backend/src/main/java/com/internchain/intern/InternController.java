package com.internchain.intern;

import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.intern.dto.InternCreateRequest;
import com.internchain.intern.dto.InternResponse;
import com.internchain.intern.dto.SetPasswordRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/intern")
public class InternController {
    private final InternService internService;
    private final CompanyRepository companyRepository;

    public InternController (InternService internService, CompanyRepository companyRepository) {
        this.internService = internService;
        this.companyRepository = companyRepository;
    }

    // Company-only: creates an intern under their own companyId (extracted from JWT, not request body)
    @PostMapping("/create")
    public ResponseEntity<InternResponse> createIntern(@Valid @RequestBody InternCreateRequest internCreateRequest, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Company not found"));
        Long companyId = company.getId();
        InternResponse savedIntern = internService.createIntern(companyId, internCreateRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedIntern);
    }

    @PostMapping("/set-password")
    public ResponseEntity<String> setPassword(@Valid @RequestBody SetPasswordRequest setPasswordRequest) {
        internService.setPassword(setPasswordRequest);
        return ResponseEntity.ok("Password updated successfully");
    }
}
