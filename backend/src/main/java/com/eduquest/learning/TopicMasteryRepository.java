package com.eduquest.learning;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TopicMasteryRepository extends JpaRepository<TopicMastery, Long> {
    Optional<TopicMastery> findByStudentIdAndTopicId(Long studentId, Long topicId);
    List<TopicMastery> findByStudentId(Long studentId);
}
