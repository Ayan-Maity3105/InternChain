package com.internchain.enrollment;

import com.internchain.enrollment.dto.EnrollmentCreateRequest;
import com.internchain.enrollment.dto.EnrollmentResponse;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.intern.Intern;
import com.internchain.intern.InternRepository;
import com.internchain.internship.Internship;
import com.internchain.internship.InternshipRepository;
import org.springframework.stereotype.Service;

@Service
public class EnrollmentService {
    private final InternshipEnrollmentRepository internshipEnrollmentRepository;
    private final InternRepository internRepository;
    private final InternshipRepository internshipRepository;

    public EnrollmentService(
            InternshipEnrollmentRepository internshipEnrollmentRepository,
            InternRepository internRepository,
            InternshipRepository internshipRepository) {
        this.internshipEnrollmentRepository = internshipEnrollmentRepository;
        this.internRepository = internRepository;
        this.internshipRepository = internshipRepository;
    }

    public EnrollmentResponse enroll(EnrollmentCreateRequest enrollmentCreateRequest, Long companyId) {
        Intern intern = internRepository.findById(enrollmentCreateRequest.getInternId())
                .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

        Internship internship = internshipRepository.findById(enrollmentCreateRequest.getInternshipId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

        if(!intern.getCompanyId().equals(companyId)) {
            throw new ResourceNotFoundException("Intern not found");
        }

        if(!internship.getCompanyId().equals(companyId)) {
            throw new ResourceNotFoundException("Internship not found");
        }


        InternshipEnrollment enrollment = new InternshipEnrollment();
        enrollment.setInternId(enrollmentCreateRequest.getInternId());
        enrollment.setInternshipId(enrollmentCreateRequest.getInternshipId());

        InternshipEnrollment savedEnrollment = internshipEnrollmentRepository.save(enrollment);

        return new EnrollmentResponse(
                savedEnrollment.getId(),
                savedEnrollment.getInternId(),
                savedEnrollment.getInternshipId(),
                savedEnrollment.getStatus(),
                savedEnrollment.getEnrolledAt()
        );
    }
}
