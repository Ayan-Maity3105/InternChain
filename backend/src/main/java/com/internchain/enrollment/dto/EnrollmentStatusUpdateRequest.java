package com.internchain.enrollment.dto;

import com.internchain.enrollment.EnrollmentStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EnrollmentStatusUpdateRequest {
    @NotNull(message = "Status is required")
    private EnrollmentStatus status;
}
