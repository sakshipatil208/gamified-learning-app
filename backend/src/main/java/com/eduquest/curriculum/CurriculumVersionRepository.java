package com.eduquest.curriculum;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CurriculumVersionRepository extends JpaRepository<CurriculumVersion, Long> {
    List<CurriculumVersion> findByBoardIdOrderByCreatedAtDesc(Long boardId);
}
