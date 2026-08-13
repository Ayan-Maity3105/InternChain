package com.internchain.intern;

import com.internchain.common.EmailService;
import com.internchain.company.Company;
import com.internchain.exception.DuplicateEmailException;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.intern.dto.InternCreateRequest;
import com.internchain.intern.dto.InternResponse;
import com.internchain.intern.dto.SetPasswordRequest;
import com.internchain.util.OtpGenerator;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class InternService {
    private final InternRepository internRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    public InternService (InternRepository internRepository, EmailService emailService, PasswordEncoder passwordEncoder) {
        this.internRepository = internRepository;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
    }

    public InternResponse createIntern(Long companyId, InternCreateRequest internCreateRequest) {
        if(internRepository.existsByEmail(internCreateRequest.getEmail())) {
            throw new DuplicateEmailException("An intern with this email already exists");
        }

        String otp = OtpGenerator.generate();
        Intern intern = new Intern();
        intern.setName(internCreateRequest.getName());
        intern.setCompanyId(companyId);
        intern.setEmail(internCreateRequest.getEmail());
        intern.setPasswordHash(passwordEncoder.encode(otp));

        Intern savedIntern =  internRepository.save(intern);

        emailService.sendOtpEmail(internCreateRequest.getEmail(), otp);

        return new InternResponse(savedIntern.getId(), savedIntern.getName(), savedIntern.getEmail(), savedIntern.getCreatedAt());
    }

    public void setPassword(SetPasswordRequest setPasswordRequest) {
        Intern intern = internRepository.findByEmail(setPasswordRequest.getEmail()).orElseThrow(() -> new RuntimeException("Intern not found"));
        intern.setPasswordHash(passwordEncoder.encode(setPasswordRequest.getNewPassword()));
        intern.setIsFirstLogin(false);
        internRepository.save(intern);
    }

    public List<InternResponse> getAllInterns(Long companyId) {
        List<Intern> interns = internRepository.findByCompanyId(companyId);

        return interns.stream()
                .map(intern -> new InternResponse(
                        intern.getId(),
                        intern.getName(),
                        intern.getEmail(),
                        intern.getCreatedAt()
                )).toList();
    }

    public InternResponse getIntern(Long internId, Company company) {
        Intern intern = internRepository.findById(internId)
                .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

        if (!intern.getCompanyId().equals(company.getId())) {
            throw new RuntimeException("Intern not found");
        }

        return new InternResponse(intern.getId(), intern.getName(), intern.getEmail(), intern.getCreatedAt());
    }
}
