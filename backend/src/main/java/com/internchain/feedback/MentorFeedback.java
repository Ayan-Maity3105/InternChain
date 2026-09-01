package com.internchain.feedback;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "feedback")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class MentorFeedback {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Long enrollmentId;

    @Column(nullable = false)
    private Integer technicalSkills;

    @Column(nullable = false)
    private Integer taskQuality;

    @Column(nullable = false)
    private Integer communication;

    @Column(nullable = false)
    private Integer problemSolving;

    @Column(nullable = false)
    private Integer punctuality;

    @Column(nullable = false)
    private Integer teamCollaboration;

    @Column(nullable = false)
    private Integer learningAttitude;

    private String overallComment;

    @Column(nullable = false)
    private String mentorName;

    @Column(nullable = false)
    private String mentorEmail;

    @Column(nullable = false, updatable = false)
    private LocalDateTime submittedAt;

    @PrePersist
    protected void onCreate() {
        submittedAt = LocalDateTime.now();
    }
}
