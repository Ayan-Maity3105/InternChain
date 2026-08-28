package com.internchain.task;

import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.intern.Intern;
import com.internchain.intern.InternRepository;
import com.internchain.task.dto.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/task")
public class TaskController {
    private final TaskService taskService;
    private final CompanyRepository companyRepository;
    private final InternRepository internRepository;

    public TaskController(TaskService taskService, CompanyRepository companyRepository, InternRepository internRepository) {
        this.taskService = taskService;
        this.companyRepository = companyRepository;
        this.internRepository = internRepository;
    }

    // company only: create new task under ongoing enrollment
    @PostMapping()
    public ResponseEntity<TaskResponse> createTask(@Valid @RequestBody TaskCreateRequest taskCreateRequest, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        TaskResponse response = taskService.createTask(company.getId(), taskCreateRequest);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // company only: list all the task across all enrollments under all internships
    @GetMapping()
    public ResponseEntity<List<TaskResponse>> getTasksForCompany(Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        List<TaskResponse> responses = taskService.getTasksForCompany(company.getId());

        return ResponseEntity.ok(responses);
    }

    // intern role: list all the task under enrollment
    @GetMapping("/me")
    public ResponseEntity<List<TaskResponse>> getTasksForIntern(Authentication authentication) {
        Intern intern = internRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

        List<TaskResponse> responses = taskService.getTasksForIntern(intern.getId());

        return ResponseEntity.ok(responses);
    }

    // intern only: update task status (2 valid state only)
    @PatchMapping("/{taskId}/status")
    public ResponseEntity<TaskResponse> updateTask(@PathVariable Long taskId, @Valid @RequestBody TaskStatusUpdateRequest taskStatusUpdateRequest, Authentication authentication) {
        Intern intern = internRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

        TaskResponse response = taskService.updateTask(taskId, intern.getId(), taskStatusUpdateRequest);

        return ResponseEntity.ok(response);
    }

    // company role: review task
    @PatchMapping("/{taskId}/review")
    public ResponseEntity<TaskResponse> reviewTask(@PathVariable Long taskId, @Valid @RequestBody TaskReviewRequest taskReviewRequest, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        TaskResponse response = taskService.reviewTask(taskId, company.getId(), taskReviewRequest);

        return ResponseEntity.ok(response);
    }

    // dual role: get particular task
    @GetMapping("/{taskId}")
    public ResponseEntity<TaskResponse> getTask(@PathVariable Long taskId, Authentication authentication) {
        TaskResponse response = taskService.getTask(taskId, authentication);
        return ResponseEntity.ok(response);
    }

    // dual role: get task summary of particular enrollment
    @GetMapping("/summary")
    public ResponseEntity<TaskSummaryResponse> getTaskSummary(@RequestParam Long enrollmentId, Authentication authentication) {
        TaskSummaryResponse response = taskService.getTaskSummary(enrollmentId, authentication);
        return ResponseEntity.ok(response);
    }
}
