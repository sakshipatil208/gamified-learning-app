package com.eduquest.gamification;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RewardTransactionRepository extends JpaRepository<RewardTransaction, Long> {
    boolean existsByStudentIdAndSourceTypeAndSourceKey(Long studentId, String sourceType, String sourceKey);
    List<RewardTransaction> findTop30ByStudentIdOrderByCreatedAtDesc(Long studentId);
}
