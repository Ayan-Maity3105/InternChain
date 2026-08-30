package com.internchain.feedback.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class MentorFeedbackResponse {
    private Long id;
    private Long enrollmentId;
    private Integer technicalSkills;
    private Integer taskQuality;
    private Integer communication;
    private Integer problemSolving;
    private Integer punctuality;
    private Integer teamCollaboration;
    private Integer learningAttitude;
    private String overallComment;
    private String mentorName;
    private String mentorEmail;
    private LocalDateTime submittedAt;
}
