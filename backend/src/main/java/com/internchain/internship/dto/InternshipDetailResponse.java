package com.internchain.internship.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class InternshipDetailResponse {
    private Long id;
    private String title;
    private String domain;
    private String companyName;
    private LocalDate startDate;
    private LocalDate endDate;
}