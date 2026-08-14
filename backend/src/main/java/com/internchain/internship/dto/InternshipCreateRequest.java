package com.internchain.internship.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class InternshipCreateRequest {
    @NotBlank(message = "Internship title cannot be blank")
    private String title;

    @NotBlank(message = "Internship domain cannot be blank")
    private String domain;

    @NotNull(message = "Internship start date cannot be empty")
    private LocalDate startDate;

    @NotNull(message = "Internship end date cannot be blank")
    private LocalDate endDate;

    private String description;
}
