package com.eduquest.parent;

import com.eduquest.common.ApiException;
import com.eduquest.common.AuditService;
import com.eduquest.learning.StudentProgress;
import com.eduquest.learning.StudentProgressRepository;
import com.eduquest.learning.TopicMastery;
import com.eduquest.learning.TopicMasteryRepository;
import com.eduquest.quiz.StudentAttempt;
import com.eduquest.quiz.StudentAttemptRepository;
import com.eduquest.security.SecurityUtils;
import com.eduquest.user.*;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/parent")
public class ParentController {
    private final ParentProfileRepository parentRepo;
    private final StudentProfileRepository studentRepo;
    private final ParentChildLinkRepository linkRepo;
    private final StudentProgressRepository progressRepo;
    private final TopicMasteryRepository masteryRepo;
    private final StudentAttemptRepository attemptRepo;
    private final ConsentRecordRepository consentRepo;
    private final AuditService auditService;

    public ParentController(ParentProfileRepository parentRepo, StudentProfileRepository studentRepo,
                            ParentChildLinkRepository linkRepo, StudentProgressRepository progressRepo,
                            TopicMasteryRepository masteryRepo, StudentAttemptRepository attemptRepo,
                            ConsentRecordRepository consentRepo, AuditService auditService) {
        this.parentRepo = parentRepo;
        this.studentRepo = studentRepo;
        this.linkRepo = linkRepo;
        this.progressRepo = progressRepo;
        this.masteryRepo = masteryRepo;
        this.attemptRepo = attemptRepo;
        this.consentRepo = consentRepo;
        this.auditService = auditService;
    }

    @GetMapping("/children")
    public List<Map<String, Object>> myChildren() {
        User u = SecurityUtils.currentUser();
        ParentProfile pp = parentRepo.findByUserId(u.getId())
                .orElseGet(() -> {
                    ParentProfile n = new ParentProfile();
                    n.setUser(u);
                    return parentRepo.save(n);
                });

        return linkRepo.findByParentId(pp.getId()).stream().map(link -> buildChildReport(link.getStudent())).toList();
    }

    @PostMapping("/link-child")
    @Transactional
    public Map<String, Object> linkChild(@RequestBody Map<String, String> body) {
        User u = SecurityUtils.currentUser();
        ParentProfile pp = parentRepo.findByUserId(u.getId()).orElseGet(() -> {
            ParentProfile n = new ParentProfile();
            n.setUser(u);
            return parentRepo.save(n);
        });
        String code = body.getOrDefault("studentCode", "").trim();
        StudentProfile sp = studentRepo.findByStudentCodeIgnoreCase(code)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No student found with code: " + code));

        if (linkRepo.findByParentIdAndStudentId(pp.getId(), sp.getId()).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "This child is already linked to your account");
        }
        ParentChildLink link = new ParentChildLink();
        link.setParent(pp);
        link.setStudent(sp);
        link.setRelationshipLabel(body.getOrDefault("relationship", "Parent"));
        linkRepo.save(link);
        auditService.log(u.getId(), u.getEmail(), "PARENT_LINK_CHILD", "STUDENT", String.valueOf(sp.getId()), "Linked via code " + code);
        return buildChildReport(sp);
    }

    @PutMapping("/children/{studentId}/controls")
    @Transactional
    public Map<String, Object> updateControls(@PathVariable Long studentId, @RequestBody Map<String, Object> body) {
        User u = SecurityUtils.currentUser();
        ParentProfile pp = parentRepo.findByUserId(u.getId()).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parent profile not found"));
        ParentChildLink link = linkRepo.findByParentIdAndStudentId(pp.getId(), studentId)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Not authorized for this student"));
        StudentProfile sp = link.getStudent();

        if (body.get("dailyTimeLimitMinutes") instanceof Number n) sp.setDailyTimeLimitMinutes(Math.max(15, Math.min(360, n.intValue())));
        if (body.get("aiTutorEnabled") instanceof Boolean b) {
            sp.setAiTutorEnabled(b);
            recordConsent(sp.getUser(), "AI_TUTOR_CONSENT", b, u.getId(), "Updated via parental controls");
        }
        if (body.get("notificationsEnabled") instanceof Boolean b) {
            sp.setNotificationsEnabled(b);
            recordConsent(sp.getUser(), "NOTIFICATIONS_CONSENT", b, u.getId(), "Updated via parental controls");
        }
        if (body.get("parentalConsentGiven") instanceof Boolean b) {
            sp.setParentalConsentGiven(b);
            recordConsent(sp.getUser(), "DPDP_PARENTAL_CONSENT", b, u.getId(), "Updated by verified parent");
        }
        studentRepo.save(sp);
        return buildChildReport(sp);
    }

    private void recordConsent(User studentUser, String type, boolean granted, Long byUserId, String notes) {
        ConsentRecord cr = new ConsentRecord();
        cr.setUser(studentUser);
        cr.setConsentType(type);
        cr.setGranted(granted);
        cr.setRecordedByUserId(byUserId);
        cr.setNotes(notes);
        consentRepo.save(cr);
    }

    private Map<String, Object> buildChildReport(StudentProfile sp) {
        List<StudentProgress> progs = progressRepo.findByStudentIdOrderByLastAccessedAtDesc(sp.getId());
        List<TopicMastery> masteries = masteryRepo.findByStudentId(sp.getId());
        List<StudentAttempt> attempts = attemptRepo.findByStudentIdOrderBySubmittedAtDesc(sp.getId());

        int totalSeconds = progs.stream().mapToInt(StudentProgress::getTimeSpentSeconds).sum();
        long completedLessons = progs.stream().filter(StudentProgress::isLessonCompleted).count();
        double avgQuiz = attempts.isEmpty() ? 0.0 :
                Math.round(attempts.stream().mapToDouble(StudentAttempt::getPercentage).average().orElse(0.0) * 10.0) / 10.0;

        List<Map<String, Object>> weakAreas = masteries.stream()
                .filter(m -> m.getMasteryScore() < 60.0)
                .map(m -> Map.<String, Object>of("topic", m.getTopic().getTitle(), "score", m.getMasteryScore(), "level", m.getMasteryLevel()))
                .toList();
        List<Map<String, Object>> strengths = masteries.stream()
                .filter(m -> m.getMasteryScore() >= 75.0)
                .map(m -> Map.<String, Object>of("topic", m.getTopic().getTitle(), "score", m.getMasteryScore(), "level", m.getMasteryLevel()))
                .toList();

        Map<String, Object> map = new HashMap<>();
        map.put("studentId", sp.getId());
        map.put("studentCode", sp.getStudentCode());
        map.put("fullName", sp.getUser().getFullName());
        map.put("boardName", sp.getBoard() != null ? sp.getBoard().getName() : "Not selected");
        map.put("className", sp.getAcademicClass() != null ? sp.getAcademicClass().getName() : "Not selected");
        map.put("xp", sp.getXp());
        map.put("coins", sp.getCoins());
        map.put("level", sp.getLevel());
        map.put("completedLessons", completedLessons);
        map.put("totalLearningMinutes", totalSeconds / 60);
        map.put("averageQuizScore", avgQuiz);
        map.put("dailyTimeLimitMinutes", sp.getDailyTimeLimitMinutes());
        map.put("aiTutorEnabled", sp.isAiTutorEnabled());
        map.put("notificationsEnabled", sp.isNotificationsEnabled());
        map.put("parentalConsentGiven", sp.isParentalConsentGiven());
        map.put("strengths", strengths);
        map.put("weakAreas", weakAreas);
        map.put("recentAttempts", attempts.stream().limit(8).map(a -> Map.of(
                "quizTitle", a.getQuiz().getTitle(),
                "percentage", a.getPercentage(),
                "marksObtained", a.getMarksObtained(),
                "totalMarks", a.getTotalMarks(),
                "submittedAt", a.getSubmittedAt()
        )).toList());
        return map;
    }
}
