package com.internchain.task;

import com.internchain.enrollment.EnrollmentStatus;
import com.internchain.enrollment.InternshipEnrollment;
import com.internchain.enrollment.InternshipEnrollmentRepository;
import com.internchain.exception.InvalidStateException;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.internship.Internship;
import com.internchain.internship.InternshipRepository;
import com.internchain.task.dto.TaskCreateRequest;
import com.internchain.task.dto.TaskResponse;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TaskService {
    private final TaskRepository taskRepository;
    private final InternshipEnrollmentRepository internshipEnrollmentRepository;
    private final InternshipRepository internshipRepository;

    public TaskService(TaskRepository taskRepository, InternshipEnrollmentRepository internshipEnrollmentRepository, InternshipRepository internshipRepository) {
        this.taskRepository = taskRepository;
        this.internshipEnrollmentRepository = internshipEnrollmentRepository;
        this.internshipRepository = internshipRepository;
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
}
