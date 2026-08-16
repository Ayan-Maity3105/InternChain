package com.internchain.enrollment.dto;

import com.internchain.enrollment.EnrollmentStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class EnrollmentResponse {
    private Long id;
    private Long internId;
    private Long internshipId;
    private EnrollmentStatus status;
    private LocalDateTime enrolledAt;
}
