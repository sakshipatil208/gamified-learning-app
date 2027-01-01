package com.eduquest.curriculum;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChapterRepository extends JpaRepository<Chapter, Long> {
    List<Chapter> findBySubjectIdOrderByChapterNumberAsc(Long subjectId);
    List<Chapter> findByTitleContainingIgnoreCase(String q);
}
