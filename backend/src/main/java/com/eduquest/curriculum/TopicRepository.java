package com.eduquest.curriculum;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TopicRepository extends JpaRepository<Topic, Long> {
    List<Topic> findByChapterIdOrderByTopicOrderAsc(Long chapterId);
    List<Topic> findByTitleContainingIgnoreCase(String q);
}
