package com.eduquest.learning;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface StudentProgressRepository extends JpaRepository<StudentProgress, Long> {
    Optional<StudentProgress> findByStudentIdAndTopicId(Long studentId, Long topicId);
    List<StudentProgress> findByStudentIdOrderByLastAccessedAtDesc(Long studentId);
}
