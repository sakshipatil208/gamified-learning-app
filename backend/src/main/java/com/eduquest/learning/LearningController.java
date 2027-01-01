package com.eduquest.learning;

import com.eduquest.common.ApiException;
import com.eduquest.curriculum.Topic;
import com.eduquest.curriculum.TopicRepository;
import com.eduquest.gamification.GamificationService;
import com.eduquest.quiz.QuizRepository;
import com.eduquest.security.SecurityUtils;
import com.eduquest.user.StudentProfile;
import com.eduquest.user.StudentProfileRepository;
import com.eduquest.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/learning")
public class LearningController {
    private final TopicRepository topicRepo;
    private final LessonRepository lessonRepo;
    private final LearningResourceRepository resourceRepo;
    private final StudentProgressRepository progressRepo;
    private final TopicMasteryRepository masteryRepo;
    private final StudentProfileRepository studentRepo;
    private final QuizRepository quizRepo;
    private final GamificationService gamificationService;

    public LearningController(TopicRepository topicRepo, LessonRepository lessonRepo,
                              LearningResourceRepository resourceRepo, StudentProgressRepository progressRepo,
                              TopicMasteryRepository masteryRepo, StudentProfileRepository studentRepo,
                              QuizRepository quizRepo, GamificationService gamificationService) {
        this.topicRepo = topicRepo;
        this.lessonRepo = lessonRepo;
        this.resourceRepo = resourceRepo;
        this.progressRepo = progressRepo;
        this.masteryRepo = masteryRepo;
        this.studentRepo = studentRepo;
        this.quizRepo = quizRepo;
        this.gamificationService = gamificationService;
    }

    @GetMapping("/topic/{topicId}")
    public Map<String, Object> getTopicLearningPage(@PathVariable Long topicId) {
        Topic topic = topicRepo.findById(topicId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Topic not found"));
        User user = SecurityUtils.currentUser();

        Optional<Lesson> lessonOpt = lessonRepo.findByTopicId(topicId);
        Map<String, Object> resp = new HashMap<>();
        resp.put("topic", topic);
        resp.put("lesson", lessonOpt.orElse(null));
        resp.put("contentPendingVerification", lessonOpt.isEmpty() || "PENDING_VERIFICATION".equals(topic.getVerificationStatus()));
        resp.put("resources", resourceRepo.findByTopicId(topicId));
        resp.put("quizzes", quizRepo.findByTopicId(topicId));

        if ("STUDENT".equals(user.getRole().getName())) {
            studentRepo.findByUserId(user.getId()).ifPresent(sp -> {
                StudentProgress prog = progressRepo.findByStudentIdAndTopicId(sp.getId(), topicId).orElseGet(() -> {
                    StudentProgress p = new StudentProgress();
                    p.setStudent(sp);
                    p.setTopic(topic);
                    p.setLessonOpened(true);
                    return progressRepo.save(p);
                });
                prog.setLessonOpened(true);
                prog.setLastAccessedAt(Instant.now());
                progressRepo.save(prog);

                // Separate mastery tracking: merely opening a lesson keeps mastery at EXPLORING (0-10%), NOT mastered!
                TopicMastery mastery = masteryRepo.findByStudentIdAndTopicId(sp.getId(), topicId).orElseGet(() -> {
                    TopicMastery tm = new TopicMastery();
                    tm.setStudent(sp);
                    tm.setTopic(topic);
                    tm.setMasteryLevel("EXPLORING");
                    tm.setMasteryScore(10.0);
                    return masteryRepo.save(tm);
                });

                resp.put("progress", prog);
                resp.put("mastery", mastery);
            });
        }
        return resp;
    }

    @PostMapping("/topic/{topicId}/complete")
    @Transactional
    public Map<String, Object> completeTopic(@PathVariable Long topicId, @RequestBody(required = false) Map<String, Object> body) {
        User user = SecurityUtils.currentUser();
        StudentProfile sp = studentRepo.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found"));
        Topic topic = topicRepo.findById(topicId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Topic not found"));

        StudentProgress prog = progressRepo.findByStudentIdAndTopicId(sp.getId(), topicId).orElseGet(() -> {
            StudentProgress p = new StudentProgress();
            p.setStudent(sp);
            p.setTopic(topic);
            return p;
        });
        prog.setLessonOpened(true);
        prog.setLessonCompleted(true);
        int extraSec = body != null && body.get("timeSpentSeconds") instanceof Number n ? n.intValue() : 120;
        prog.setTimeSpentSeconds(prog.getTimeSpentSeconds() + Math.max(0, Math.min(extraSec, 3600)));
        if (body != null && body.get("sectionsCompletedJson") != null) {
            prog.setSectionsCompletedJson(body.get("sectionsCompletedJson").toString());
        }
        prog.setLastAccessedAt(Instant.now());
        progressRepo.save(prog);

        // Completing lesson moves mastery to PRACTICING (40%), full MASTERED requires passing assessment >= 75%
        TopicMastery mastery = masteryRepo.findByStudentIdAndTopicId(sp.getId(), topicId).orElseGet(() -> {
            TopicMastery tm = new TopicMastery();
            tm.setStudent(sp);
            tm.setTopic(topic);
            return tm;
        });
        if (mastery.getMasteryScore() < 40.0) {
            mastery.setMasteryScore(40.0);
            mastery.setMasteryLevel("PRACTICING");
            mastery.setUpdatedAt(Instant.now());
            masteryRepo.save(mastery);
        }

        boolean rewarded = gamificationService.awardReward(sp, "LESSON_COMPLETE", "TOPIC:" + topicId, 35, 15,
                "Completed lesson: " + topic.getTitle());

        return Map.of(
                "completed", true,
                "rewarded", rewarded,
                "xpEarned", rewarded ? 35 : 0,
                "coinsEarned", rewarded ? 15 : 0,
                "mastery", mastery,
                "totalXp", sp.getXp(),
                "totalCoins", sp.getCoins(),
                "level", sp.getLevel()
        );
    }

    @GetMapping("/my-progress")
    public Map<String, Object> myProgress() {
        User user = SecurityUtils.currentUser();
        StudentProfile sp = studentRepo.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found"));
        return Map.of(
                "progress", progressRepo.findByStudentIdOrderByLastAccessedAtDesc(sp.getId()),
                "masteries", masteryRepo.findByStudentId(sp.getId())
        );
    }

    @PostMapping("/lesson")
    @PreAuthorize("hasRole('ADMIN')")
    public Lesson upsertLesson(@RequestBody Lesson req) {
        if (req.getTopic() == null || req.getTopic().getId() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "topic.id is required");
        }
        Lesson existing = lessonRepo.findByTopicId(req.getTopic().getId()).orElseGet(Lesson::new);
        existing.setTopic(topicRepo.findById(req.getTopic().getId()).orElseThrow());
        existing.setIntroduction(req.getIntroduction());
        existing.setSimpleExplanation(req.getSimpleExplanation());
        existing.setDetailedExplanation(req.getDetailedExplanation());
        existing.setSummary(req.getSummary());
        existing.setVerificationStatus(req.getVerificationStatus() != null ? req.getVerificationStatus() : "VERIFIED");
        existing.setUpdatedAt(Instant.now());
        return lessonRepo.save(existing);
    }
}
