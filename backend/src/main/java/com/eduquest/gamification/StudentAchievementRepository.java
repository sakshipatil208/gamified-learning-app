package com.eduquest.gamification;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudentAchievementRepository extends JpaRepository<StudentAchievement, Long> {
    List<StudentAchievement> findByStudentIdOrderByUnlockedAtDesc(Long studentId);
    boolean existsByStudentIdAndAchievementId(Long studentId, Long achievementId);
}
