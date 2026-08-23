package com.internchain.internship.dto;

import com.internchain.internship.InternshipStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class InternshipResponse {
    private Long id;
    private Long companyId;
    private String title;
    private String domain;
    private LocalDate startDate;
    private LocalDate endDate;
    private String description;
    private InternshipStatus status;
    private LocalDateTime createdAt;
}
