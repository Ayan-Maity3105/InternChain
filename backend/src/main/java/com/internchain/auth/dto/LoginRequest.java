package com.internchain.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class LoginRequest {
    @NotBlank(message = "Email cannot be empty")
    @Email(message = "Please provide a valid Email")
    private String email;

    @NotBlank(message = "Password cannot be empty")
    private String password;
}
