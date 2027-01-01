package com.eduquest.user;

import com.eduquest.common.ApiException;
import com.eduquest.security.SecurityUtils;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final NotificationRepository notificationRepo;
    private final ConsentRecordRepository consentRepo;

    public UserController(NotificationRepository notificationRepo, ConsentRecordRepository consentRepo) {
        this.notificationRepo = notificationRepo;
        this.consentRepo = consentRepo;
    }

    @GetMapping("/notifications")
    public List<Notification> myNotifications() {
        User u = SecurityUtils.currentUser();
        return notificationRepo.findTop50ByUserIdOrderByCreatedAtDesc(u.getId());
    }

    @GetMapping("/notifications/unread-count")
    public Map<String, Long> unreadCount() {
        User u = SecurityUtils.currentUser();
        return Map.of("count", notificationRepo.countByUserIdAndReadFlagFalse(u.getId()));
    }

    @PostMapping("/notifications/{id}/read")
    public Map<String, Object> markRead(@PathVariable Long id) {
        User u = SecurityUtils.currentUser();
        Notification n = notificationRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification not found"));
        if (!n.getUser().getId().equals(u.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }
        n.setReadFlag(true);
        notificationRepo.save(n);
        return Map.of("id", id, "read", true);
    }

    @GetMapping("/consents")
    public List<ConsentRecord> myConsents() {
        User u = SecurityUtils.currentUser();
        return consentRepo.findByUserIdOrderByRecordedAtDesc(u.getId());
    }
}
