package com.eduquest.user;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ConsentRecordRepository extends JpaRepository<ConsentRecord, Long> {
    List<ConsentRecord> findByUserIdOrderByRecordedAtDesc(Long userId);
}
