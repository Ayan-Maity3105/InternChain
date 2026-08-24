package com.internchain.task;

import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.task.dto.TaskCreateRequest;
import com.internchain.task.dto.TaskResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/task")
public class TaskController {
    private final TaskService taskService;
    private final CompanyRepository companyRepository;

    public TaskController(TaskService taskService, CompanyRepository companyRepository) {
        this.taskService = taskService;
        this.companyRepository = companyRepository;
    }

    // company only: create new task under ongoing enrollment
    @PostMapping()
    public ResponseEntity<TaskResponse> createTask(@Valid @RequestBody TaskCreateRequest taskCreateRequest, Authentication authentication) {
        Company company = companyRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        TaskResponse response = taskService.createTask(company.getId(), taskCreateRequest);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
