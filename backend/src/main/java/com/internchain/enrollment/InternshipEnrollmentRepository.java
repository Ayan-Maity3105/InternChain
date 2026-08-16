package com.internchain.enrollment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InternshipEnrollmentRepository extends JpaRepository<InternshipEnrollment, Long> {
    List<InternshipEnrollment> findByInternId(Long internId);

    List<InternshipEnrollment> findByInternshipId(Long internshipId);
}
