package com.eduquest.quiz;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuizRepository extends JpaRepository<Quiz, Long> {
    List<Quiz> findByTopicId(Long topicId);
    List<Quiz> findBySubjectId(Long subjectId);
    List<Quiz> findByTitleContainingIgnoreCase(String q);
    boolean existsByTopicId(Long topicId);
}
