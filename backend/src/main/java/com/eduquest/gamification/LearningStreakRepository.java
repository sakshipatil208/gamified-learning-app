package com.eduquest.gamification;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface LearningStreakRepository extends JpaRepository<LearningStreak, Long> {
    Optional<LearningStreak> findByStudentId(Long studentId);
}
