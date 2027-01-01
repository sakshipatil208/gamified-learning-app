package com.eduquest.curriculum;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SubjectRepository extends JpaRepository<Subject, Long> {
    List<Subject> findByBoardIdAndAcademicClassId(Long boardId, Long classId);
    List<Subject> findByBoardId(Long boardId);
    List<Subject> findByNameContainingIgnoreCase(String q);
}
