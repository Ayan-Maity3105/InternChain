package com.internchain.company.dto;

import com.internchain.company.CompanySize;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CompanyRegisterRequest {

    @NotBlank(message = "Company Name cannot be empty.")
    private String companyName;

    @NotBlank(message = "Email cannot be empty.")
    @Email(message = "Please provide a valid Email.")
    private String email;

    @NotBlank(message = "Password cannot be empty.")
    @Size(min = 8, message = "Password should be minimum 8 characters long.")
    private String password;

    private CompanySize companySize;

    private String industry;
}
