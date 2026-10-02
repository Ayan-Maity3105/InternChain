package com.internchain.enrollment;

import com.internchain.certificate.CertificateRepository;
import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.enrollment.dto.EnrollmentCreateRequest;
import com.internchain.enrollment.dto.EnrollmentResponse;
import com.internchain.enrollment.dto.EnrollmentStatusUpdateRequest;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.intern.Intern;
import com.internchain.intern.InternRepository;
import com.internchain.internship.Internship;
import com.internchain.internship.InternshipRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EnrollmentService {
    private final InternshipEnrollmentRepository internshipEnrollmentRepository;
    private final InternRepository internRepository;
    private final InternshipRepository internshipRepository;
    private final CompanyRepository companyRepository;
    private final CertificateRepository certificateRepository;

    public EnrollmentService(
            InternshipEnrollmentRepository internshipEnrollmentRepository,
            InternRepository internRepository,
            InternshipRepository internshipRepository,
            CompanyRepository companyRepository,
            CertificateRepository certificateRepository) {
        this.internshipEnrollmentRepository = internshipEnrollmentRepository;
        this.internRepository = internRepository;
        this.internshipRepository = internshipRepository;
        this.companyRepository = companyRepository;
        this.certificateRepository = certificateRepository;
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

    public EnrollmentResponse updateStatus(
            Long enrollmentId,
            Long companyId,
            EnrollmentStatusUpdateRequest request) {
        InternshipEnrollment internshipEnrollment = internshipEnrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship Enrollment not found"));

        Internship internship = internshipRepository.findById(internshipEnrollment.getInternshipId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

        if(!internship.getCompanyId().equals(companyId)) {
            throw new ResourceNotFoundException("Internship Enrollment not found");
        }

        EnrollmentStatus currentStatus = internshipEnrollment.getStatus();
        EnrollmentStatus newStatus = request.getStatus();

        boolean validateStatus = switch (currentStatus) {
            case ONGOING -> newStatus == EnrollmentStatus.COMPLETED || newStatus == EnrollmentStatus.TERMINATED;
            case COMPLETED -> false;
            case CERTIFICATE_ISSUED -> false;
            case TERMINATED -> false;
        };

        if (!validateStatus) {
            throw new IllegalArgumentException(
                    "Invalid status transition from " + currentStatus + " to " + newStatus
            );
        }
        internshipEnrollment.setStatus(newStatus);
        InternshipEnrollment savedEnrollment = internshipEnrollmentRepository.save(internshipEnrollment);

        return new EnrollmentResponse(
                savedEnrollment.getId(),
                savedEnrollment.getInternId(),
                savedEnrollment.getInternshipId(),
                savedEnrollment.getStatus(),
                savedEnrollment.getEnrolledAt()
        );
    }

    public EnrollmentResponse getEnrollment(Long enrollmentId, Authentication authentication) {
        InternshipEnrollment enrollment = internshipEnrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found"));

        boolean isCompany = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_COMPANY"));

        if (isCompany) {
            Company company = companyRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

            Internship internship = internshipRepository.findById(enrollment.getInternshipId())
                    .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

            if (!internship.getCompanyId().equals(company.getId())) {
                throw new ResourceNotFoundException("Enrollment not found");
            }
        } else {
            Intern intern = internRepository.findByEmail(authentication.getName())
                    .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

            if (!enrollment.getInternId().equals(intern.getId())) {
                throw new ResourceNotFoundException("Enrollment not found");
            }
        }

        return new EnrollmentResponse(
                enrollment.getId(),
                enrollment.getInternId(),
                enrollment.getInternshipId(),
                enrollment.getStatus(),
                enrollment.getEnrolledAt()
        );
    }

    public List<EnrollmentResponse> getMyEnrollment(Authentication authentication) {
        Intern intern = internRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

        List<InternshipEnrollment> enrollments = internshipEnrollmentRepository.findByInternId(intern.getId());

        return enrollments.stream()
//                .filter(enrollment -> enrollment.getStatus() == EnrollmentStatus.ONGOING)
                .map(enrollment -> new EnrollmentResponse(
                        enrollment.getId(),
                        enrollment.getInternId(),
                        enrollment.getInternshipId(),
                        enrollment.getStatus(),
                        enrollment.getEnrolledAt()
                ))
                .toList();
    }

    public List<EnrollmentResponse> getAllEnrollment(Long internshipId, Long companyId) {
        Internship internship = internshipRepository.findById(internshipId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

        if(!internship.getCompanyId().equals(companyId)) {
            throw new ResourceNotFoundException("Internship not found");
        }

        List<InternshipEnrollment> internshipEnrollments = internshipEnrollmentRepository.findByInternshipId(internshipId);

        return internshipEnrollments.stream()
                .map(enrollment -> new EnrollmentResponse(
                        enrollment.getId(),
                        enrollment.getInternId(),
                        enrollment.getInternshipId(),
                        enrollment.getStatus(),
                        enrollment.getEnrolledAt()
                )).toList();
    }

    public List<EnrollmentResponse> getEnrollmentOfIntern(Long internId, Long companyId) {
        Intern intern = internRepository.findById(internId)
                .orElseThrow(() -> new ResourceNotFoundException("Intern not found"));

        if(!intern.getCompanyId().equals(companyId)) {
            throw new ResourceNotFoundException("Intern not found");
        }

        List<InternshipEnrollment> enrollments = internshipEnrollmentRepository.findByInternId(internId);

        return enrollments.stream()
                .map(enrollment -> new EnrollmentResponse(
                        enrollment.getId(),
                        enrollment.getInternId(),
                        enrollment.getInternshipId(),
                        enrollment.getStatus(),
                        enrollment.getEnrolledAt()
                ))
                .toList();
    }

    public List<EnrollmentResponse> getCompletedEnrollment(Long companyId) {
        List<Internship> internships = internshipRepository.findByCompanyId(companyId);

        List<InternshipEnrollment> enrollments = internships.stream()
                .flatMap(
                        internship -> internshipEnrollmentRepository.findByInternshipId(internship.getId()).stream()
                ).toList();

        return enrollments.stream()
                .filter(enrollment -> enrollment.getStatus() == EnrollmentStatus.COMPLETED)
                .filter(enrollment -> !certificateRepository.existsByEnrollmentId(enrollment.getId()))
                .map(
                        enrollment -> new EnrollmentResponse(
                                enrollment.getId(),
                                enrollment.getInternId(),
                                enrollment.getInternshipId(),
                                enrollment.getStatus(),
                                enrollment.getEnrolledAt()
                        )
                ).toList();
    }
}
