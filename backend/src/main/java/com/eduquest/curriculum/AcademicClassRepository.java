package com.eduquest.curriculum;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AcademicClassRepository extends JpaRepository<AcademicClass, Long> {
    Optional<AcademicClass> findByCodeIgnoreCase(String code);
    List<AcademicClass> findAllByOrderByDisplayOrderAsc();
}
