package com.eduquest.gamification;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface MissionRepository extends JpaRepository<Mission, Long> {
    Optional<Mission> findByCode(String code);
    List<Mission> findByActionType(String actionType);
}
