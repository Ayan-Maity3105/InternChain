package com.internchain.intern;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InternRepository extends JpaRepository<Intern, Long> {
    Optional<Intern> findByEmail(String email);

    Boolean existsByEmail(String email);

    List<Intern> findByCompanyId(Long companyId);
}
