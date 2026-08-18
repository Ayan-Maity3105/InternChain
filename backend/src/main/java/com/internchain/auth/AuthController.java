package com.internchain.auth;

import com.internchain.auth.dto.LoginRequest;
import com.internchain.auth.dto.LoginResponse;
import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.intern.Intern;
import com.internchain.intern.InternRepository;
import com.internchain.security.JwtUtil;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final CompanyRepository companyRepository;
    private final InternRepository internRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(
            CompanyRepository companyRepository,
            InternRepository internRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil
    ) {
        this.companyRepository = companyRepository;
        this.internRepository = internRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest loginRequest) {
        // check company first
        Optional<Company> companyOpt = companyRepository.findByEmail(loginRequest.getEmail());
        if(companyOpt.isPresent() && passwordEncoder.matches(loginRequest.getPassword(), companyOpt.get().getPasswordHash())) {
            Company company = companyOpt.get();
            Map<String, Object> claims= new HashMap<>();
            claims.put("role", "COMPANY");
            claims.put("companyId", company.getId());
            String token = jwtUtil.generateToken(company.getEmail(),claims);
            return ResponseEntity.ok(new LoginResponse(token, "COMPANY"));
        }

        Optional<Intern> internOpt = internRepository.findByEmail(loginRequest.getEmail());
        if(internOpt.isPresent() && passwordEncoder.matches(loginRequest.getPassword(), internOpt.get().getPasswordHash())) {
            Intern intern = internOpt.get();
            Map<String, Object> claims = new HashMap<>();
            claims.put("role", "INTERN");
            claims.put("internId", intern.getId());
            claims.put("firstLogin", intern.getIsFirstLogin());
            String token = jwtUtil.generateToken(intern.getEmail(), claims);
            return ResponseEntity.ok(new LoginResponse(token, "INTERN"));
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Invalid credentials"));
    }
}
