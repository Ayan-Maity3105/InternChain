package com.internchain.task.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class TaskSummaryResponse {
    private Long total;
    private Long pending;
    private Long inProgress;
    private Long submitted;
    private Long completed;
}
