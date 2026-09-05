package com.internchain.internship;

import com.internchain.company.Company;
import com.internchain.company.CompanyRepository;
import com.internchain.enrollment.InternshipEnrollmentRepository;
import com.internchain.exception.ResourceNotFoundException;
import com.internchain.internship.dto.InternshipCreateRequest;
import com.internchain.internship.dto.InternshipDetailResponse;
import com.internchain.internship.dto.InternshipResponse;
import com.internchain.internship.dto.InternshipStatusUpdateRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InternshipService {
    private final InternshipRepository internshipRepository;
    private final CompanyRepository companyRepository;
    private final InternshipEnrollmentRepository internshipEnrollmentRepository;

    public InternshipService(InternshipRepository internshipRepository, CompanyRepository companyRepository, InternshipEnrollmentRepository internshipEnrollmentRepository) {
        this.internshipRepository = internshipRepository;
        this.companyRepository = companyRepository;
        this.internshipEnrollmentRepository = internshipEnrollmentRepository;
    }

    public InternshipResponse createInternship(InternshipCreateRequest internshipCreateRequest, Long companyId) {
        if(!internshipCreateRequest.getEndDate().isAfter(internshipCreateRequest.getStartDate())) {
            throw new IllegalArgumentException("Start Date should be before End Date");
        }

        Internship internship = new Internship();

        internship.setCompanyId(companyId);
        internship.setTitle(internshipCreateRequest.getTitle());
        internship.setDomain(internshipCreateRequest.getDomain());
        internship.setStartDate(internshipCreateRequest.getStartDate());
        internship.setEndDate(internshipCreateRequest.getEndDate());
        internship.setDescription(internshipCreateRequest.getDescription());

        Internship response = internshipRepository.save(internship);

        return new InternshipResponse(
                response.getId(),
                response.getCompanyId(),
                response.getTitle(),
                response.getDomain(),
                response.getStartDate(),
                response.getEndDate(),
                response.getDescription(),
                response.getStatus(),
                response.getCreatedAt()
        );
    }

    public List<InternshipResponse> getAllInternship(Long companyId) {
        List<Internship> internships = internshipRepository.findByCompanyId(companyId);

        return internships.stream()
                .map(internship -> new InternshipResponse(
                        internship.getId(),
                        internship.getCompanyId(),
                        internship.getTitle(),
                        internship.getDomain(),
                        internship.getStartDate(),
                        internship.getEndDate(),
                        internship.getDescription(),
                        internship.getStatus(),
                        internship.getCreatedAt()
                )).toList();
    }

    public InternshipResponse getInternship(Long internshipId, Long companyId) {
        Internship internship = internshipRepository.findById(internshipId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

        if(!internship.getCompanyId().equals(companyId)) {
            throw new ResourceNotFoundException("Internship not found");
        }

        return new InternshipResponse(
                internship.getId(),
                internship.getCompanyId(),
                internship.getTitle(),
                internship.getDomain(),
                internship.getStartDate(),
                internship.getEndDate(),
                internship.getDescription(),
                internship.getStatus(),
                internship.getCreatedAt()
        );
    }

    public InternshipResponse updateStatus(Long internshipId, Long companyId, InternshipStatusUpdateRequest request) {
        Internship internship = internshipRepository.findById(internshipId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

        if(!internship.getCompanyId().equals(companyId)) {
            throw new ResourceNotFoundException("Internship not found");
        }

        InternshipStatus currentStatus = internship.getStatus();
        InternshipStatus newStatus = request.getStatus();

        boolean validTransition = switch (currentStatus) {
            case OPEN -> newStatus == InternshipStatus.ACTIVE;
            case ACTIVE -> newStatus == InternshipStatus.COMPLETED;
            case COMPLETED -> false; // terminal state, no further transitions
        };

        if (!validTransition) {
            throw new IllegalArgumentException(
                    "Invalid status transition from " + currentStatus + " to " + newStatus
            );
        }

        internship.setStatus(newStatus);
        Internship saved = internshipRepository.save(internship);

        return new InternshipResponse(
                saved.getId(), saved.getCompanyId(), saved.getTitle(), saved.getDomain(),
                saved.getStartDate(), saved.getEndDate(), saved.getDescription(),
                saved.getStatus(), saved.getCreatedAt()
        );
    }

    public InternshipDetailResponse getInternshipDetailForIntern(Long internshipId, Long internId) {
        Internship internship = internshipRepository.findById(internshipId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found"));

        boolean isEnrolled = internshipEnrollmentRepository.findByInternshipId(internshipId).stream()
                .anyMatch(enrollment -> enrollment.getInternId().equals(internId));

        if (!isEnrolled) {
            throw new ResourceNotFoundException("Internship not found");
        }

        Company company = companyRepository.findById(internship.getCompanyId())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        return new InternshipDetailResponse(
                internship.getId(), internship.getTitle(), internship.getDomain(),
                company.getCompanyName(), internship.getStartDate(), internship.getEndDate()
        );
    }
}
