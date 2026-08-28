package com.internchain.feedback.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MentorFeedbackRequest {
    @Min(value = 0, message = "Score must be at least 0")
    @Max(value = 10, message = "Score cannot be more than 10")
    private Integer technicalSkills;

    @Min(value = 0, message = "Score must be at least 0")
    @Max(value = 10, message = "Score cannot be more than 10")
    private Integer taskQuality;

    @Min(value = 0, message = "Score must be at least 0")
    @Max(value = 10, message = "Score cannot be more than 10")
    private Integer communication;

    @Min(value = 0, message = "Score must be at least 0")
    @Max(value = 10, message = "Score cannot be more than 10")
    private Integer problemSolving;

    @Min(value = 0, message = "Score must be at least 0")
    @Max(value = 10, message = "Score cannot be more than 10")
    private Integer punctuality;

    @Min(value = 0, message = "Score must be at least 0")
    @Max(value = 10, message = "Score cannot be more than 10")
    private Integer teamCollaboration;

    @Min(value = 0, message = "Score must be at least 0")
    @Max(value = 10, message = "Score cannot be more than 10")
    private Integer learningAttitude;

    private String overallComment;

    @NotBlank(message = "Mentor's name cannot be blank")
    private String mentorName;

    @NotBlank(message = "Mentor's email cannot be blank")
    @Email(message = "Please provide a valid email")
    private String mentorEmail;
}
