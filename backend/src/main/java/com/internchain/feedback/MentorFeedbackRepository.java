package com.internchain.feedback;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MentorFeedbackRepository extends JpaRepository<MentorFeedback, Long> {
    Optional<MentorFeedback> findByEnrollmentId(Long enrollmentId);

    boolean existsByEnrollmentId(Long enrollmentId);
}
