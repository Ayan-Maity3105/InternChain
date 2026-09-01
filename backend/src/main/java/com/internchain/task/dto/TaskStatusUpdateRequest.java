package com.internchain.task.dto;

import com.internchain.task.TaskStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TaskStatusUpdateRequest {
    @NotNull(message = "Task status cannot be blank")
    private TaskStatus status;
}
