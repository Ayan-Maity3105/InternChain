package com.internchain.company.dto;

import com.internchain.company.CompanySize;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class CompanyResponse {
    private Long id;
    private String companyName;
    private String email;
    private String industry;
    private CompanySize companySize;
    private LocalDateTime createdAt;
}
