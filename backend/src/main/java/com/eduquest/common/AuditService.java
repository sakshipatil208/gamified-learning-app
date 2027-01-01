package com.eduquest.common;

import org.springframework.stereotype.Service;

@Service
public class AuditService {
    private final AuditLogRepository repo;

    public AuditService(AuditLogRepository repo) {
        this.repo = repo;
    }

    public void log(Long userId, String actorEmail, String action, String entityType, String entityId, String details) {
        repo.save(new AuditLog(userId, actorEmail, action, entityType, entityId, details));
    }
}
