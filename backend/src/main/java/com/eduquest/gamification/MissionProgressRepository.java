package com.eduquest.gamification;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface MissionProgressRepository extends JpaRepository<MissionProgress, Long> {
    Optional<MissionProgress> findByStudentIdAndMissionIdAndPeriodKey(Long studentId, Long missionId, String periodKey);
    List<MissionProgress> findByStudentIdAndPeriodKey(Long studentId, String periodKey);
}
