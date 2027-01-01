package com.eduquest.learning;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface LessonRepository extends JpaRepository<Lesson, Long> {
    Optional<Lesson> findByTopicId(Long topicId);
    boolean existsByTopicId(Long topicId);
}
