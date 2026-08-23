package com.internchain.task.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class TaskCreateRequest {
    @NotNull(message = "Enrollment Id cannot be blank")
    private Long enrollmentId;

    @NotBlank(message = "Task title cannot be blank")
    private String title;

    private String description;

    @NotNull(message = "Task Due date cannot be blank")
    private LocalDate dueDate;
}
