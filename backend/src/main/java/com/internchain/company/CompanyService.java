package com.internchain.company;

import com.internchain.company.dto.CompanyRegisterRequest;
import com.internchain.company.dto.CompanyResponse;
import com.internchain.company.dto.CompanyUpdateRequest;
import com.internchain.exception.DuplicateEmailException;
import com.internchain.exception.ResourceNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class CompanyService {
    private final CompanyRepository companyRepository;
    private final PasswordEncoder passwordEncoder;

    public CompanyService(CompanyRepository companyRepository, PasswordEncoder passwordEncoder) {
        this.companyRepository = companyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // register company
    public CompanyResponse register(CompanyRegisterRequest request) {
        if(companyRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateEmailException("Email already exists");
        }

        Company company = new Company();
        company.setCompanyName(request.getCompanyName());
        company.setEmail(request.getEmail());
        company.setCompanySize(request.getCompanySize());
        company.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        company.setIndustry(request.getIndustry());

        Company saved = companyRepository.save(company);
        return new CompanyResponse(saved.getId(), saved.getCompanyName(), saved.getEmail(), saved.getIndustry(), saved.getCompanySize(), saved.getCreatedAt());
    }

    // update company
    public CompanyResponse updateProfile(Long companyId, CompanyUpdateRequest companyUpdateRequest) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        if(companyUpdateRequest.getCompanyName() != null) {
            company.setCompanyName(companyUpdateRequest.getCompanyName());
        }
        if(companyUpdateRequest.getCompanySize() != null) {
            company.setCompanySize(companyUpdateRequest.getCompanySize());
        }
        if(companyUpdateRequest.getIndustry() != null) {
            company.setIndustry(companyUpdateRequest.getIndustry());
        }

        Company saved = companyRepository.save(company);
        return new CompanyResponse(saved.getId(), saved.getCompanyName(), saved.getEmail(), saved.getIndustry(), saved.getCompanySize(), saved.getCreatedAt());
    }
}
