package com.eduquest.quiz;

import com.eduquest.common.ApiException;
import com.eduquest.curriculum.*;
import com.eduquest.gamification.GamificationService;
import com.eduquest.learning.TopicMastery;
import com.eduquest.learning.TopicMasteryRepository;
import com.eduquest.security.SecurityUtils;
import com.eduquest.user.StudentProfile;
import com.eduquest.user.StudentProfileRepository;
import com.eduquest.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/api/quizzes")
public class QuizController {
    private final QuizRepository quizRepo;
    private final QuestionRepository questionRepo;
    private final StudentAttemptRepository attemptRepo;
    private final StudentProfileRepository studentRepo;
    private final TopicMasteryRepository masteryRepo;
    private final SubjectRepository subjectRepo;
    private final TopicRepository topicRepo;
    private final GamificationService gamificationService;

    public QuizController(QuizRepository quizRepo, QuestionRepository questionRepo,
                          StudentAttemptRepository attemptRepo, StudentProfileRepository studentRepo,
                          TopicMasteryRepository masteryRepo, SubjectRepository subjectRepo,
                          TopicRepository topicRepo, GamificationService gamificationService) {
        this.quizRepo = quizRepo;
        this.questionRepo = questionRepo;
        this.attemptRepo = attemptRepo;
        this.studentRepo = studentRepo;
        this.masteryRepo = masteryRepo;
        this.subjectRepo = subjectRepo;
        this.topicRepo = topicRepo;
        this.gamificationService = gamificationService;
    }

    @GetMapping
    public List<Map<String, Object>> listQuizzes(@RequestParam(required = false) Long subjectId,
                                                 @RequestParam(required = false) Long topicId) {
        List<Quiz> list;
        if (topicId != null) list = quizRepo.findByTopicId(topicId);
        else if (subjectId != null) list = quizRepo.findBySubjectId(subjectId);
        else list = quizRepo.findAll();

        return list.stream().map(q -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", q.getId());
            m.put("title", q.getTitle());
            m.put("quizType", q.getQuizType());
            m.put("durationMinutes", q.getDurationMinutes());
            m.put("totalMarks", q.getTotalMarks());
            m.put("passingPercentage", q.getPassingPercentage());
            m.put("questionCount", questionRepo.countByQuizId(q.getId()));
            m.put("subjectName", q.getSubject() != null ? q.getSubject().getName() : null);
            m.put("topicId", q.getTopic() != null ? q.getTopic().getId() : null);
            m.put("topicTitle", q.getTopic() != null ? q.getTopic().getTitle() : null);
            return m;
        }).toList();
    }

    @GetMapping("/{quizId}")
    public Map<String, Object> getQuizForAttempt(@PathVariable Long quizId) {
        Quiz q = quizRepo.findById(quizId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Quiz not found"));
        List<Map<String, Object>> safeQuestions = questionRepo.findByQuizIdOrderByIdAsc(quizId).stream().map(qn -> {
            Map<String, Object> row = new HashMap<>();
            row.put("id", qn.getId());
            row.put("questionType", qn.getQuestionType());
            row.put("difficulty", qn.getDifficulty());
            row.put("prompt", qn.getPrompt());
            row.put("optionsJson", qn.getOptionsJson());
            row.put("marks", qn.getMarks());
            row.put("topicTag", qn.getTopicTag());
            return row;
        }).toList();

        return Map.of("quiz", q, "questions", safeQuestions);
    }

    public record SubmitQuizRequest(Map<String, String> answers, Integer timeTakenSeconds) {}

    @PostMapping("/{quizId}/submit")
    @Transactional
    public Map<String, Object> submitQuiz(@PathVariable Long quizId, @RequestBody SubmitQuizRequest req) {
        User user = SecurityUtils.currentUser();
        StudentProfile sp = studentRepo.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Only students can submit quizzes for rewards"));
        Quiz quiz = quizRepo.findById(quizId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Quiz not found"));
        List<Question> questions = questionRepo.findByQuizIdOrderByIdAsc(quizId);

        int totalMarks = 0, obtained = 0, correct = 0, incorrect = 0;
        List<Map<String, Object>> review = new ArrayList<>();
        Set<String> revisionTags = new LinkedHashSet<>();

        Map<String, String> ansMap = req.answers() != null ? req.answers() : Map.of();

        for (Question qn : questions) {
            totalMarks += qn.getMarks();
            String submitted = ansMap.getOrDefault(String.valueOf(qn.getId()), "").trim();
            boolean isCorrect;
            if ("SHORT_ANSWER".equals(qn.getQuestionType()) || "LONG_ANSWER".equals(qn.getQuestionType())) {
                isCorrect = submitted.length() >= 8 &&
                        submitted.toLowerCase().contains(qn.getCorrectAnswer().trim().toLowerCase().split(" ")[0]);
            } else {
                isCorrect = submitted.equalsIgnoreCase(qn.getCorrectAnswer().trim());
            }

            if (isCorrect) {
                obtained += qn.getMarks();
                correct++;
            } else {
                incorrect++;
                if (qn.getTopicTag() != null && !qn.getTopicTag().isBlank()) revisionTags.add(qn.getTopicTag());
                else if (quiz.getTopic() != null) revisionTags.add(quiz.getTopic().getTitle());
            }

            Map<String, Object> r = new HashMap<>();
            r.put("questionId", qn.getId());
            r.put("prompt", qn.getPrompt());
            r.put("submittedAnswer", submitted);
            r.put("correctAnswer", qn.getCorrectAnswer());
            r.put("isCorrect", isCorrect);
            r.put("marksAwarded", isCorrect ? qn.getMarks() : 0);
            r.put("explanation", qn.getExplanation());
            review.add(r);
        }

        double percentage = totalMarks == 0 ? 0.0 : Math.round((obtained * 1000.0) / totalMarks) / 10.0;

        // Server-side mastery update (separate from opening a lesson!)
        if (quiz.getTopic() != null) {
            TopicMastery tm = masteryRepo.findByStudentIdAndTopicId(sp.getId(), quiz.getTopic().getId()).orElseGet(() -> {
                TopicMastery n = new TopicMastery();
                n.setStudent(sp);
                n.setTopic(quiz.getTopic());
                return n;
            });
            tm.setAttemptsCount(tm.getAttemptsCount() + 1);
            if (percentage > tm.getBestQuizPercentage()) tm.setBestQuizPercentage(percentage);
            tm.setMasteryScore(Math.max(tm.getMasteryScore(), percentage));
            if (tm.getMasteryScore() >= 75.0) {
                tm.setMasteryLevel("MASTERED");
                tm.setNextRevisionAt(Instant.now().plus(7, ChronoUnit.DAYS));
            } else if (tm.getMasteryScore() >= 40.0) {
                tm.setMasteryLevel("PRACTICING");
                tm.setNextRevisionAt(Instant.now().plus(2, ChronoUnit.DAYS));
            } else {
                tm.setMasteryLevel("EXPLORING");
                tm.setNextRevisionAt(Instant.now().plus(1, ChronoUnit.DAYS));
            }
            tm.setUpdatedAt(Instant.now());
            masteryRepo.save(tm);
        }

        int xp = percentage >= 40 ? (int) Math.round(30 + percentage * 0.6) : 15;
        int coins = percentage >= 40 ? (int) Math.round(15 + percentage * 0.3) : 5;
        String rewardKey = "QUIZ:" + quizId + ":" + (percentage >= 80 ? "HIGH" : "ATTEMPT_" + attemptRepo.findByStudentIdOrderBySubmittedAtDesc(sp.getId()).size());
        boolean rewarded = gamificationService.awardReward(sp, "QUIZ", rewardKey, xp, coins, "Quiz: " + quiz.getTitle() + " (" + percentage + "%)");
        if (percentage >= 80) gamificationService.unlock(sp, "QUIZ_MASTER");

        StudentAttempt attempt = new StudentAttempt();
        attempt.setStudent(sp);
        attempt.setQuiz(quiz);
        attempt.setMarksObtained(obtained);
        attempt.setTotalMarks(totalMarks);
        attempt.setPercentage(percentage);
        attempt.setCorrectCount(correct);
        attempt.setIncorrectCount(incorrect);
        attempt.setTimeTakenSeconds(req.timeTakenSeconds() != null ? req.timeTakenSeconds() : 0);
        attempt.setSuggestedRevisionJson(revisionTags.toString());
        attempt.setXpAwarded(rewarded ? xp : 0);
        attempt.setCoinsAwarded(rewarded ? coins : 0);
        attemptRepo.save(attempt);

        Map<String, Object> result = new HashMap<>();
        result.put("attemptId", attempt.getId());
        result.put("marksObtained", obtained);
        result.put("totalMarks", totalMarks);
        result.put("percentage", percentage);
        result.put("correctCount", correct);
        result.put("incorrectCount", incorrect);
        result.put("timeTakenSeconds", attempt.getTimeTakenSeconds());
        result.put("passed", percentage >= quiz.getPassingPercentage());
        result.put("suggestedRevisionTopics", revisionTags);
        result.put("xpEarned", rewarded ? xp : 0);
        result.put("coinsEarned", rewarded ? coins : 0);
        result.put("review", review);
        return result;
    }

    @GetMapping("/my-attempts")
    public List<StudentAttempt> myAttempts() {
        User user = SecurityUtils.currentUser();
        StudentProfile sp = studentRepo.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found"));
        return attemptRepo.findByStudentIdOrderBySubmittedAtDesc(sp.getId());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Transactional
    public Quiz createQuiz(@RequestBody Map<String, Object> body) {
        User u = SecurityUtils.currentUser();
        Quiz q = new Quiz();
        q.setTitle((String) body.get("title"));
        q.setQuizType((String) body.getOrDefault("quizType", "TOPIC_QUIZ"));
        q.setDurationMinutes(((Number) body.getOrDefault("durationMinutes", 15)).intValue());
        q.setPassingPercentage(((Number) body.getOrDefault("passingPercentage", 40)).intValue());
        q.setCreatedByUserId(u.getId());
        if (body.get("subjectId") instanceof Number sid) subjectRepo.findById(sid.longValue()).ifPresent(q::setSubject);
        if (body.get("topicId") instanceof Number tid) topicRepo.findById(tid.longValue()).ifPresent(q::setTopic);
        q = quizRepo.save(q);

        int totalMarks = 0;
        if (body.get("questions") instanceof List<?> qList) {
            for (Object item : qList) {
                if (item instanceof Map<?, ?> qm) {
                    Question qn = new Question();
                    qn.setQuiz(q);
                    qn.setQuestionType(String.valueOf(qm.get("questionType") != null ? qm.get("questionType") : "MCQ"));
                    qn.setDifficulty(String.valueOf(qm.get("difficulty") != null ? qm.get("difficulty") : "MEDIUM"));
                    qn.setPrompt(String.valueOf(qm.get("prompt")));
                    qn.setOptionsJson(qm.get("optionsJson") != null ? String.valueOf(qm.get("optionsJson")) : "[]");
                    qn.setCorrectAnswer(String.valueOf(qm.get("correctAnswer")));
                    qn.setExplanation(qm.get("explanation") != null ? String.valueOf(qm.get("explanation")) : "");
                    int marks = qm.get("marks") instanceof Number m ? m.intValue() : 2;
                    qn.setMarks(marks);
                    totalMarks += marks;
                    questionRepo.save(qn);
                }
            }
        }
        q.setTotalMarks(totalMarks);
        return quizRepo.save(q);
    }
}
