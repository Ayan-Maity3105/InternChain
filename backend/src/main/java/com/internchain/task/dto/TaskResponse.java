package com.internchain.task.dto;

import com.internchain.task.TaskStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class TaskResponse {
    private Long id;
    private Long enrollmentId;
    private String title;
    private String description;
    private LocalDate dueDate;
    private TaskStatus status;
    private Integer rating;
    private String reviewNote;
    private LocalDateTime assignedAt;
    private LocalDateTime completedAt;
}
