package com.internchain.internship.dto;

import com.internchain.internship.InternshipStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class InternshipStatusUpdateRequest {
    @NotNull(message = "Status is required")
    private InternshipStatus status;
}
