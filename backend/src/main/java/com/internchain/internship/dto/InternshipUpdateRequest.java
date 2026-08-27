package com.internchain.internship.dto;

import com.internchain.internship.InternshipStatus;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDate;

@Getter
@Setter
public class InternshipUpdateRequest {
    private String title;
    private String domain;
    private LocalDate startDate;
    private LocalDate endDate;
    private InternshipStatus status;
}
