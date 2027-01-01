package com.eduquest.admin;

import com.eduquest.common.ApiException;
import com.eduquest.common.AuditLog;
import com.eduquest.common.AuditLogRepository;
import com.eduquest.common.AuditService;
import com.eduquest.curriculum.*;
import com.eduquest.learning.LessonRepository;
import com.eduquest.quiz.QuizRepository;
import com.eduquest.quiz.StudentAttemptRepository;
import com.eduquest.security.SecurityUtils;
import com.eduquest.user.User;
import com.eduquest.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    private final UserRepository userRepo;
    private final EducationBoardRepository boardRepo;
    private final SubjectRepository subjectRepo;
    private final ChapterRepository chapterRepo;
    private final TopicRepository topicRepo;
    private final LessonRepository lessonRepo;
    private final QuizRepository quizRepo;
    private final StudentAttemptRepository attemptRepo;
    private final AuditLogRepository auditRepo;
    private final AuditService auditService;
    private final String aiProvider;
    private final String aiModel;

    public AdminController(UserRepository userRepo, EducationBoardRepository boardRepo,
                           SubjectRepository subjectRepo, ChapterRepository chapterRepo,
                           TopicRepository topicRepo, LessonRepository lessonRepo,
                           QuizRepository quizRepo, StudentAttemptRepository attemptRepo,
                           AuditLogRepository auditRepo, AuditService auditService,
                           @Value("${app.ai.provider}") String aiProvider,
                           @Value("${app.ai.model}") String aiModel) {
        this.userRepo = userRepo;
        this.boardRepo = boardRepo;
        this.subjectRepo = subjectRepo;
        this.chapterRepo = chapterRepo;
        this.topicRepo = topicRepo;
        this.lessonRepo = lessonRepo;
        this.quizRepo = quizRepo;
        this.attemptRepo = attemptRepo;
        this.auditRepo = auditRepo;
        this.auditService = auditService;
        this.aiProvider = aiProvider;
        this.aiModel = aiModel;
    }

    @GetMapping("/analytics")
    public Map<String, Object> analytics() {
        List<User> allUsers = userRepo.findAll();
        Map<String, Long> roleBreakdown = new HashMap<>();
        for (User u : allUsers) {
            roleBreakdown.merge(u.getRole().getName(), 1L, Long::sum);
        }
        return Map.of(
                "totalUsers", allUsers.size(),
                "roleBreakdown", roleBreakdown,
                "totalBoards", boardRepo.count(),
                "totalSubjects", subjectRepo.count(),
                "totalChapters", chapterRepo.count(),
                "totalTopics", topicRepo.count(),
                "totalLessons", lessonRepo.count(),
                "totalQuizzes", quizRepo.count(),
                "totalQuizAttempts", attemptRepo.count(),
                "aiConfig", Map.of("provider", aiProvider, "model", aiModel, "safetyFilterEnabled", true)
        );
    }

    @GetMapping("/users")
    public List<Map<String, Object>> users() {
        return userRepo.findAll().stream().map(u -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", u.getId());
            m.put("fullName", u.getFullName());
            m.put("email", u.getEmail());
            m.put("role", u.getRole().getName());
            m.put("preferredLanguage", u.getPreferredLanguage());
            m.put("active", u.isActive());
            m.put("createdAt", u.getCreatedAt());
            return m;
        }).toList();
    }

    @PatchMapping("/users/{userId}/status")
    public Map<String, Object> toggleUser(@PathVariable Long userId, @RequestBody Map<String, Boolean> body) {
        User u = userRepo.findById(userId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (body.containsKey("active")) u.setActive(body.get("active"));
        userRepo.save(u);
        User admin = SecurityUtils.currentUser();
        auditService.log(admin.getId(), admin.getEmail(), "ADMIN_USER_STATUS", "USER", String.valueOf(userId), "active=" + u.isActive());
        return Map.of("id", userId, "active", u.isActive());
    }

    @GetMapping("/audit-logs")
    public List<AuditLog> auditLogs() {
        return auditRepo.findTop100ByOrderByCreatedAtDesc();
    }
}
