package com.eduquest.curriculum;

import com.eduquest.common.ApiException;
import com.eduquest.common.AuditService;
import com.eduquest.learning.LessonRepository;
import com.eduquest.quiz.QuizRepository;
import com.eduquest.security.SecurityUtils;
import com.eduquest.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@RequestMapping("/api/curriculum")
public class CurriculumController {
    private final EducationBoardRepository boardRepo;
    private final AcademicYearRepository yearRepo;
    private final AcademicClassRepository classRepo;
    private final SubjectRepository subjectRepo;
    private final ChapterRepository chapterRepo;
    private final TopicRepository topicRepo;
    private final SubtopicRepository subtopicRepo;
    private final CurriculumVersionRepository versionRepo;
    private final LessonRepository lessonRepo;
    private final QuizRepository quizRepo;
    private final AuditService auditService;

    public CurriculumController(EducationBoardRepository boardRepo, AcademicYearRepository yearRepo,
                                AcademicClassRepository classRepo, SubjectRepository subjectRepo,
                                ChapterRepository chapterRepo, TopicRepository topicRepo,
                                SubtopicRepository subtopicRepo, CurriculumVersionRepository versionRepo,
                                LessonRepository lessonRepo, QuizRepository quizRepo,
                                AuditService auditService) {
        this.boardRepo = boardRepo;
        this.yearRepo = yearRepo;
        this.classRepo = classRepo;
        this.subjectRepo = subjectRepo;
        this.chapterRepo = chapterRepo;
        this.topicRepo = topicRepo;
        this.subtopicRepo = subtopicRepo;
        this.versionRepo = versionRepo;
        this.lessonRepo = lessonRepo;
        this.quizRepo = quizRepo;
        this.auditService = auditService;
    }

    @GetMapping("/boards")
    public List<EducationBoard> getBoards() {
        return boardRepo.findAll();
    }

    @GetMapping("/classes")
    public List<AcademicClass> getClasses() {
        return classRepo.findAllByOrderByDisplayOrderAsc();
    }

    @GetMapping("/subjects")
    public List<Subject> getSubjects(@RequestParam(required = false) Long boardId,
                                     @RequestParam(required = false) Long classId) {
        if (boardId != null && classId != null) {
            return subjectRepo.findByBoardIdAndAcademicClassId(boardId, classId);
        }
        if (boardId != null) return subjectRepo.findByBoardId(boardId);
        return subjectRepo.findAll();
    }

    @GetMapping("/chapters/by-subject/{subjectId}")
    public List<Map<String, Object>> getChapters(@PathVariable Long subjectId) {
        return chapterRepo.findBySubjectIdOrderByChapterNumberAsc(subjectId).stream().map(ch -> {
            List<Topic> topics = topicRepo.findByChapterIdOrderByTopicOrderAsc(ch.getId());
            Map<String, Object> m = new HashMap<>();
            m.put("id", ch.getId());
            m.put("chapterNumber", ch.getChapterNumber());
            m.put("title", ch.getTitle());
            m.put("titleMr", ch.getTitleMr());
            m.put("titleHi", ch.getTitleHi());
            m.put("summary", ch.getSummary());
            m.put("verificationStatus", ch.getVerificationStatus());
            m.put("published", ch.isPublished());
            m.put("versionTag", ch.getVersionTag());
            m.put("sourceReference", ch.getSourceReference());
            m.put("topics", topics.stream().map(t -> Map.of(
                    "id", t.getId(),
                    "topicOrder", t.getTopicOrder(),
                    "title", t.getTitle(),
                    "titleMr", t.getTitleMr() != null ? t.getTitleMr() : "",
                    "titleHi", t.getTitleHi() != null ? t.getTitleHi() : "",
                    "difficulty", t.getDifficulty(),
                    "estimatedMinutes", t.getEstimatedMinutes(),
                    "verificationStatus", t.getVerificationStatus(),
                    "hasLesson", lessonRepo.existsByTopicId(t.getId()),
                    "hasQuiz", quizRepo.existsByTopicId(t.getId())
            )).toList());
            return m;
        }).toList();
    }

    @GetMapping("/topics/{topicId}")
    public Map<String, Object> getTopic(@PathVariable Long topicId) {
        Topic t = topicRepo.findById(topicId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Topic not found"));
        return Map.of(
                "topic", t,
                "subtopics", subtopicRepo.findByTopicIdOrderBySubtopicOrderAsc(topicId),
                "hasLesson", lessonRepo.existsByTopicId(topicId),
                "hasQuiz", quizRepo.existsByTopicId(topicId)
        );
    }

    @GetMapping("/versions/{boardId}")
    public List<CurriculumVersion> getVersions(@PathVariable Long boardId) {
        return versionRepo.findByBoardIdOrderByCreatedAtDesc(boardId);
    }

    @GetMapping("/coverage")
    public Map<String, Object> getCoverage(@RequestParam(required = false) Long boardId,
                                           @RequestParam(required = false) Long classId) {
        List<Subject> subjects = (boardId != null && classId != null)
                ? subjectRepo.findByBoardIdAndAcademicClassId(boardId, classId)
                : (boardId != null ? subjectRepo.findByBoardId(boardId) : subjectRepo.findAll());

        int totalSubjects = subjects.size();
        int totalChapters = 0, totalTopics = 0, verifiedTopics = 0, pendingTopics = 0;
        int topicsWithLessons = 0, topicsWithQuizzes = 0;
        List<Map<String, Object>> gaps = new ArrayList<>();

        for (Subject s : subjects) {
            List<Chapter> chs = chapterRepo.findBySubjectIdOrderByChapterNumberAsc(s.getId());
            if (chs.isEmpty()) {
                gaps.add(Map.of("type", "MISSING_CHAPTERS", "subject", s.getName(), "className", s.getAcademicClass().getName(),
                        "board", s.getBoard().getCode(), "status", s.getVerificationStatus(),
                        "message", "No chapters imported yet — pending official syllabus verification."));
            }
            for (Chapter ch : chs) {
                totalChapters++;
                List<Topic> tps = topicRepo.findByChapterIdOrderByTopicOrderAsc(ch.getId());
                if (tps.isEmpty()) {
                    gaps.add(Map.of("type", "MISSING_TOPICS", "subject", s.getName(), "chapter", ch.getTitle(),
                            "message", "Chapter has no topics yet."));
                }
                for (Topic t : tps) {
                    totalTopics++;
                    if ("VERIFIED".equalsIgnoreCase(t.getVerificationStatus())) verifiedTopics++;
                    else pendingTopics++;
                    boolean hasLesson = lessonRepo.existsByTopicId(t.getId());
                    boolean hasQuiz = quizRepo.existsByTopicId(t.getId());
                    if (hasLesson) topicsWithLessons++;
                    else gaps.add(Map.of("type", "MISSING_LESSON", "topicId", t.getId(), "topic", t.getTitle(),
                            "subject", s.getName(), "message", "Topic is missing its 20-section learning lesson."));
                    if (hasQuiz) topicsWithQuizzes++;
                    else gaps.add(Map.of("type", "MISSING_QUIZ", "topicId", t.getId(), "topic", t.getTitle(),
                            "subject", s.getName(), "message", "Topic is missing a final assessment quiz."));
                }
            }
        }

        double lessonPct = totalTopics == 0 ? 0 : Math.round((topicsWithLessons * 1000.0) / totalTopics) / 10.0;
        double quizPct = totalTopics == 0 ? 0 : Math.round((topicsWithQuizzes * 1000.0) / totalTopics) / 10.0;

        Map<String, Object> report = new HashMap<>();
        report.put("totalSubjects", totalSubjects);
        report.put("totalChapters", totalChapters);
        report.put("totalTopics", totalTopics);
        report.put("verifiedTopics", verifiedTopics);
        report.put("pendingVerificationTopics", pendingTopics);
        report.put("topicsWithLessons", topicsWithLessons);
        report.put("topicsWithQuizzes", topicsWithQuizzes);
        report.put("lessonCoveragePercent", lessonPct);
        report.put("quizCoveragePercent", quizPct);
        report.put("gaps", gaps.stream().limit(60).toList());
        return report;
    }

    // --- ADMIN CURRICULUM MANAGEMENT ---
    @PostMapping("/boards")
    @PreAuthorize("hasRole('ADMIN')")
    public EducationBoard createBoard(@RequestBody EducationBoard board) {
        EducationBoard saved = boardRepo.save(board);
        User u = SecurityUtils.currentUser();
        auditService.log(u.getId(), u.getEmail(), "CREATE_BOARD", "BOARD", String.valueOf(saved.getId()), saved.getCode());
        return saved;
    }

    @PostMapping("/subjects")
    @PreAuthorize("hasRole('ADMIN')")
    public Subject createSubject(@RequestBody Map<String, Object> body) {
        Long boardId = ((Number) body.get("boardId")).longValue();
        Long classId = ((Number) body.get("classId")).longValue();
        Subject s = new Subject();
        s.setBoard(boardRepo.findById(boardId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Board not found")));
        s.setAcademicClass(classRepo.findById(classId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Class not found")));
        s.setCode((String) body.getOrDefault("code", "SUB-" + System.currentTimeMillis()));
        s.setName((String) body.get("name"));
        s.setNameMr((String) body.get("nameMr"));
        s.setNameHi((String) body.get("nameHi"));
        s.setPlanetName((String) body.getOrDefault("planetName", s.getName() + " World"));
        s.setPlanetColor((String) body.getOrDefault("planetColor", "#6366f1"));
        s.setSourceReference((String) body.get("sourceReference"));
        s.setVerificationStatus((String) body.getOrDefault("verificationStatus", "PENDING_VERIFICATION"));
        s.setPublished(Boolean.TRUE.equals(body.get("published")));
        Subject saved = subjectRepo.save(s);
        User u = SecurityUtils.currentUser();
        auditService.log(u.getId(), u.getEmail(), "CREATE_SUBJECT", "SUBJECT", String.valueOf(saved.getId()), saved.getName());
        return saved;
    }

    @PostMapping("/chapters")
    @PreAuthorize("hasRole('ADMIN')")
    public Chapter createChapter(@RequestBody Map<String, Object> body) {
        Long subjectId = ((Number) body.get("subjectId")).longValue();
        Chapter ch = new Chapter();
        ch.setSubject(subjectRepo.findById(subjectId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Subject not found")));
        ch.setChapterNumber(((Number) body.getOrDefault("chapterNumber", 1)).intValue());
        ch.setTitle((String) body.get("title"));
        ch.setTitleMr((String) body.get("titleMr"));
        ch.setTitleHi((String) body.get("titleHi"));
        ch.setSummary((String) body.get("summary"));
        ch.setSourceReference((String) body.get("sourceReference"));
        ch.setVerificationStatus((String) body.getOrDefault("verificationStatus", "PENDING_VERIFICATION"));
        ch.setPublished(Boolean.TRUE.equals(body.get("published")));
        return chapterRepo.save(ch);
    }

    @PostMapping("/topics")
    @PreAuthorize("hasRole('ADMIN')")
    public Topic createTopic(@RequestBody Map<String, Object> body) {
        Long chapterId = ((Number) body.get("chapterId")).longValue();
        Topic t = new Topic();
        t.setChapter(chapterRepo.findById(chapterId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Chapter not found")));
        t.setTopicOrder(((Number) body.getOrDefault("topicOrder", 1)).intValue());
        t.setTitle((String) body.get("title"));
        t.setTitleMr((String) body.get("titleMr"));
        t.setTitleHi((String) body.get("titleHi"));
        t.setDifficulty((String) body.getOrDefault("difficulty", "MEDIUM"));
        t.setEstimatedMinutes(((Number) body.getOrDefault("estimatedMinutes", 20)).intValue());
        t.setSourceReference((String) body.get("sourceReference"));
        t.setVerificationStatus((String) body.getOrDefault("verificationStatus", "PENDING_VERIFICATION"));
        t.setPublished(Boolean.TRUE.equals(body.get("published")));
        return topicRepo.save(t);
    }

    @PatchMapping("/topics/{topicId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public Topic updateTopicStatus(@PathVariable Long topicId, @RequestBody Map<String, Object> body) {
        Topic t = topicRepo.findById(topicId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Topic not found"));
        if (body.containsKey("verificationStatus")) t.setVerificationStatus((String) body.get("verificationStatus"));
        if (body.containsKey("published")) t.setPublished(Boolean.TRUE.equals(body.get("published")));
        return topicRepo.save(t);
    }

    /**
     * CSV syllabus importer. Expected header:
     * boardCode,classCode,subjectName,chapterNumber,chapterTitle,topicOrder,topicTitle,sourceReference,verificationStatus
     */
    @PostMapping("/import-csv")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, Object> importCsv(@RequestParam("file") MultipartFile file) {
        int imported = 0;
        List<String> errors = new ArrayList<>();
        try (BufferedReader br = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            int lineNo = 0;
            while ((line = br.readLine()) != null) {
                lineNo++;
                if (lineNo == 1 && line.toLowerCase().contains("boardcode")) continue;
                if (line.isBlank()) continue;
                String[] parts = line.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)", -1);
                if (parts.length < 7) {
                    errors.add("Line " + lineNo + ": expected at least 7 columns");
                    continue;
                }
                String boardCode = parts[0].trim().replace("\"", "");
                String classCode = parts[1].trim().replace("\"", "");
                String subjectName = parts[2].trim().replace("\"", "");
                int chNo = Integer.parseInt(parts[3].trim());
                String chTitle = parts[4].trim().replace("\"", "");
                int topicOrder = Integer.parseInt(parts[5].trim());
                String topicTitle = parts[6].trim().replace("\"", "");
                String sourceRef = parts.length > 7 ? parts[7].trim().replace("\"", "") : "";
                String status = parts.length > 8 && !parts[8].isBlank() ? parts[8].trim().replace("\"", "") : "PENDING_VERIFICATION";

                EducationBoard board = boardRepo.findByCodeIgnoreCase(boardCode).orElse(null);
                AcademicClass cls = classRepo.findByCodeIgnoreCase(classCode).orElse(null);
                if (board == null || cls == null) {
                    errors.add("Line " + lineNo + ": unknown board or class (" + boardCode + "/" + classCode + ")");
                    continue;
                }

                Subject subject = subjectRepo.findByBoardIdAndAcademicClassId(board.getId(), cls.getId()).stream()
                        .filter(s -> s.getName().equalsIgnoreCase(subjectName)).findFirst()
                        .orElseGet(() -> {
                            Subject s = new Subject();
                            s.setBoard(board);
                            s.setAcademicClass(cls);
                            s.setCode(subjectName.toUpperCase().replaceAll("[^A-Z0-9]", "_"));
                            s.setName(subjectName);
                            s.setPlanetName(subjectName + " Planet");
                            s.setVerificationStatus(status);
                            s.setSourceReference(sourceRef);
                            s.setPublished(true);
                            return subjectRepo.save(s);
                        });

                Chapter ch = chapterRepo.findBySubjectIdOrderByChapterNumberAsc(subject.getId()).stream()
                        .filter(c -> c.getChapterNumber() == chNo).findFirst()
                        .orElseGet(() -> {
                            Chapter c = new Chapter();
                            c.setSubject(subject);
                            c.setChapterNumber(chNo);
                            c.setTitle(chTitle);
                            c.setVerificationStatus(status);
                            c.setSourceReference(sourceRef);
                            c.setPublished(true);
                            return chapterRepo.save(c);
                        });

                Topic topic = new Topic();
                topic.setChapter(ch);
                topic.setTopicOrder(topicOrder);
                topic.setTitle(topicTitle);
                topic.setVerificationStatus(status);
                topic.setSourceReference(sourceRef);
                topic.setPublished(true);
                topicRepo.save(topic);
                imported++;
            }
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "CSV import failed: " + e.getMessage());
        }
        User u = SecurityUtils.currentUser();
        auditService.log(u.getId(), u.getEmail(), "CSV_IMPORT", "CURRICULUM", "BULK", "Imported " + imported + " topics");
        return Map.of("importedTopics", imported, "errors", errors);
    }
}
