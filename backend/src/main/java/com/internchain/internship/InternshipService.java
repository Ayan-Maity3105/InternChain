package com.internchain.internship;

import com.internchain.internship.dto.InternshipCreateRequest;
import com.internchain.internship.dto.InternshipResponse;
import org.springframework.stereotype.Service;

@Service
public class InternshipService {
    private final InternshipRepository internshipRepository;

    public InternshipService(InternshipRepository internshipRepository) {
        this.internshipRepository = internshipRepository;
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
}
