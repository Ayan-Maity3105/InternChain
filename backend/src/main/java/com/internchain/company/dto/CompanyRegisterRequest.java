package com.internchain.company.dto;

import com.internchain.company.CompanySize;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class CompanyRegisterRequest {
    private Long id;

    @NotBlank(message = "Company Name cannot be empty.")
    private String companyName;

    @Email(message = "Please provide a valid Email.")
    private String email;

    @Size(min = 8, message = "Password should be minimum 8 characters long.")
    private String password;

    private CompanySize industry;
}
