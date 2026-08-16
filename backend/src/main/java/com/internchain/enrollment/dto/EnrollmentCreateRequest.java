package com.internchain.enrollment.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EnrollmentCreateRequest {
    @NotNull(message = "Intern ID cannot be blank")
    private Long internId;

    @NotNull(message = "Internship ID cannot be blank")
    private Long internshipId;
}
