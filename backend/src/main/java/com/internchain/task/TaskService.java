package com.internchain.task;

import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.enrollment.EnrollmentStatus;
import com.internchain.enrollment.InternshipEnrollment;
import com.internchain.enrollment.InternshipEnrollmentRepository;
import com.internchain.exception.InvalidStateException;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.intern.Intern;
import com.internchain.intern.InternRepository;
import com.internchain.internship.Internship;
import com.internchain.internship.InternshipRepository;
import com.internchain.task.dto.*;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TaskService {
    private final TaskRepository taskRepository;
    private final InternshipEnrollmentRepository internshipEnrollmentRepository;
    private final InternshipRepository internshipRepository;
    private final CompanyRepository companyRepository;
    private final InternRepository internRepository;

    public TaskService(TaskRepository taskRepository, InternshipEnrollmentRepository internshipEnrollmentRepository, InternshipRepository internshipRepository, CompanyRepository companyRepository, InternRepository internRepository) {
        this.taskRepository = taskRepository;
        this.internshipEnrollmentRepository = internshipEnrollmentRepository;
        this.internshipRepository = internshipRepository;
        this.companyRepository = companyRepository;
        this.internRepository = internRepository;
    }

    public TaskResponse createTask(Long companyId, TaskCreateRequest request) {
        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(request.getEnrollmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found"));

        Internship internship = internshipRepository.findById(enrollment.getInternshipId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

        if(!internship.getCompanyId().equals(companyId)) {
            throw new ResourceNotFoundException("Enrollment not found");
        }

        if (enrollment.getStatus() != EnrollmentStatus.ONGOING) {
            throw new InvalidStateException("Cannot assign a task to an enrollment that is not ONGOING");
        }

        Task task = new Task();
        task.setEnrollmentId(request.getEnrollmentId());
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setDueDate(request.getDueDate());

        Task saved = taskRepository.save(task);

        return new TaskResponse(
                saved.getId(),
                saved.getEnrollmentId(),
                saved.getTitle(),
                saved.getDescription(),
                saved.getDueDate(),
                saved.getStatus(),
                saved.getRating(),
                saved.getReviewNote(),
                saved.getAssignedAt(),
                saved.getCompletedAt()
        );
    }

    public List<TaskResponse> getTasksForCompany(Long companyId) {
        List<Internship> internships = internshipRepository.findByCompanyId(companyId);

        List<InternshipEnrollment> enrollments = internships.stream()
                .flatMap(
                        internship -> internshipEnrollmentRepository.findByInternshipId(internship.getId()).stream()
                ).toList();

        List<Task> tasks = enrollments.stream()
                .flatMap(
                        enrollment -> taskRepository.findByEnrollmentId(enrollment.getId()).stream()
                ).toList();

        return tasks.stream()
                .map(
                        task -> new TaskResponse(
                           task.getId(),
                           task.getEnrollmentId(),
                           task.getTitle(),
                           task.getDescription(),
                           task.getDueDate(),
                           task.getStatus(),
                           task.getRating(),
                           task.getReviewNote(),
                           task.getAssignedAt(),
                           task.getCompletedAt()
                        )
                ).toList();
    }

    public List<TaskResponse> getTasksForIntern(Long internId) {
        List<InternshipEnrollment> enrollments = internshipEnrollmentRepository.findByInternId(internId);

        List<Task> tasks = enrollments.stream()
                .flatMap(
                        enrollment -> taskRepository.findByEnrollmentId(enrollment.getId()).stream()
                ).toList();

        return tasks.stream()
                .map(
                        task -> new TaskResponse(
                        task.getId(),
                        task.getEnrollmentId(),
                        task.getTitle(),
                        task.getDescription(),
                        task.getDueDate(),
                        task.getStatus(),
                        task.getRating(),
                        task.getReviewNote(),
                        task.getAssignedAt(),
                        task.getCompletedAt()
                )).toList();
    }

    public TaskResponse updateTask(Long taskId, Long internId, TaskStatusUpdateRequest request) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(task.getEnrollmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship Enrollment not found"));

        if(!enrollment.getInternId().equals(internId)) {
            throw new ResourceNotFoundException("Internship Enrollment not found");
        }

        TaskStatus currentStatus = task.getStatus();
        TaskStatus newStatus = request.getStatus();

        boolean validTransition = switch(currentStatus) {
            case PENDING -> newStatus == TaskStatus.IN_PROGRESS;
            case IN_PROGRESS -> newStatus == TaskStatus.SUBMITTED;
            case SUBMITTED -> false;
            case COMPLETED -> false;
        };

        if(!validTransition) {
            throw new IllegalArgumentException(
                    "Invalid status transition from " + currentStatus + " to " + newStatus
            );
        }

        task.setStatus(newStatus);
        Task saved = taskRepository.save(task);

        return new TaskResponse(
                saved.getId(),
                saved.getEnrollmentId(),
                saved.getTitle(),
                saved.getDescription(),
                saved.getDueDate(),
                saved.getStatus(),
                saved.getRating(),
                saved.getReviewNote(),
                saved.getAssignedAt(),
                saved.getCompletedAt()
        );
    }

    public TaskResponse reviewTask(Long taskId, Long companyId, TaskReviewRequest request) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(task.getEnrollmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship Enrollment not found"));

        Internship internship = internshipRepository.findById(enrollment.getInternshipId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

        if(!internship.getCompanyId().equals(companyId)) {
            throw new ResourceNotFoundException("Internship not found");
        }

        if(task.getStatus() != TaskStatus.SUBMITTED) {
            throw new InvalidStateException("Cannot complete a task that is not SUBMITTED yet.");
        }

        task.setStatus(TaskStatus.COMPLETED);
        task.setRating(request.getRating());
        task.setReviewNote(request.getReviewNote());
        task.setCompletedAt(LocalDateTime.now());

        Task saved = taskRepository.save(task);

        return new TaskResponse(
                saved.getId(),
                saved.getEnrollmentId(),
                saved.getTitle(),
                saved.getDescription(),
                saved.getDueDate(),
                saved.getStatus(),
                saved.getRating(),
                saved.getReviewNote(),
                saved.getAssignedAt(),
                saved.getCompletedAt()
        );
    }

    public TaskResponse getTask(Long taskId, Authentication authentication) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(task.getEnrollmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship Enrollment not found"));

        boolean isCompany = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_COMPANY"));

        if (isCompany) {
            Company company = companyRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

            Internship internship = internshipRepository.findById(enrollment.getInternshipId())
                    .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

            if (!internship.getCompanyId().equals(company.getId())) {
                throw new ResourceNotFoundException("Task not found");
            }
        } else {
            Intern intern = internRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

            if (!enrollment.getInternId().equals(intern.getId())) {
                throw new ResourceNotFoundException("Task not found");
            }
        }

        return new TaskResponse(
                task.getId(), task.getEnrollmentId(), task.getTitle(), task.getDescription(),
                task.getDueDate(), task.getStatus(), task.getRating(), task.getReviewNote(),
                task.getAssignedAt(), task.getCompletedAt()
        );
    }

    public TaskSummaryResponse getTaskSummary(Long enrollmentId, Authentication authentication) {
        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship Enrollment not found"));

        boolean isCompany = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_COMPANY"));

        if(isCompany) {
            Company company = companyRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

            Internship internship = internshipRepository.findById(enrollment.getInternshipId())
                    .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

            if(!internship.getCompanyId().equals(company.getId())) {
                throw new ResourceNotFoundException("Enrollment not found");
            }
        }
        else {
            Intern intern = internRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

            if(!enrollment.getInternId().equals(intern.getId())) {
                throw new ResourceNotFoundException("Enrollment not found");
            }
        }

        List<Task> tasks = taskRepository.findByEnrollmentId(enrollment.getId());

        long total = tasks.size();
        long pending = tasks.stream().filter(task -> task.getStatus() == TaskStatus.PENDING).count();
        long inProgress = tasks.stream().filter(task -> task.getStatus() == TaskStatus.IN_PROGRESS).count();
        long submitted = tasks.stream().filter(t -> t.getStatus() == TaskStatus.SUBMITTED).count();
        long completed = tasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();

        return new TaskSummaryResponse(total, pending, inProgress, submitted, completed);
    }
}
