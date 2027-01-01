package com.eduquest.curriculum;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AcademicYearRepository extends JpaRepository<AcademicYear, Long> {
    List<AcademicYear> findByBoardId(Long boardId);
}
