package com.eduquest.teacher;

import com.eduquest.common.ApiException;
import com.eduquest.curriculum.*;
import com.eduquest.learning.TopicMastery;
import com.eduquest.learning.TopicMasteryRepository;
import com.eduquest.quiz.QuizRepository;
import com.eduquest.quiz.StudentAttemptRepository;
import com.eduquest.security.SecurityUtils;
import com.eduquest.user.*;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/teacher")
public class TeacherController {
    private final TeacherProfileRepository teacherRepo;
    private final ClassroomRepository classroomRepo;
    private final ClassroomStudentRepository csRepo;
    private final AssignmentRepository assignmentRepo;
    private final StudentProfileRepository studentRepo;
    private final EducationBoardRepository boardRepo;
    private final AcademicClassRepository classRepo;
    private final TopicRepository topicRepo;
    private final QuizRepository quizRepo;
    private final TopicMasteryRepository masteryRepo;
    private final StudentAttemptRepository attemptRepo;
    private final NotificationRepository notificationRepo;

    public TeacherController(TeacherProfileRepository teacherRepo, ClassroomRepository classroomRepo,
                             ClassroomStudentRepository csRepo, AssignmentRepository assignmentRepo,
                             StudentProfileRepository studentRepo, EducationBoardRepository boardRepo,
                             AcademicClassRepository classRepo, TopicRepository topicRepo,
                             QuizRepository quizRepo, TopicMasteryRepository masteryRepo,
                             StudentAttemptRepository attemptRepo, NotificationRepository notificationRepo) {
        this.teacherRepo = teacherRepo;
        this.classroomRepo = classroomRepo;
        this.csRepo = csRepo;
        this.assignmentRepo = assignmentRepo;
        this.studentRepo = studentRepo;
        this.boardRepo = boardRepo;
        this.classRepo = classRepo;
        this.topicRepo = topicRepo;
        this.quizRepo = quizRepo;
        this.masteryRepo = masteryRepo;
        this.attemptRepo = attemptRepo;
        this.notificationRepo = notificationRepo;
    }

    private TeacherProfile currentTeacher() {
        User u = SecurityUtils.currentUser();
        return teacherRepo.findByUserId(u.getId()).orElseGet(() -> {
            TeacherProfile tp = new TeacherProfile();
            tp.setUser(u);
            return teacherRepo.save(tp);
        });
    }

    @GetMapping("/classrooms")
    public List<Map<String, Object>> listClassrooms() {
        TeacherProfile tp = currentTeacher();
        return classroomRepo.findByTeacherId(tp.getId()).stream().map(c -> {
            List<ClassroomStudent> members = csRepo.findByClassroomId(c.getId());
            List<Map<String, Object>> studentRows = members.stream().map(cs -> {
                StudentProfile sp = cs.getStudent();
                List<TopicMastery> ms = masteryRepo.findByStudentId(sp.getId());
                double avgMastery = ms.isEmpty() ? 0 : Math.round(ms.stream().mapToDouble(TopicMastery::getMasteryScore).average().orElse(0) * 10) / 10.0;
                long attempts = attemptRepo.findByStudentIdOrderBySubmittedAtDesc(sp.getId()).size();
                Map<String, Object> sr = new HashMap<>();
                sr.put("studentId", sp.getId());
                sr.put("studentCode", sp.getStudentCode());
                sr.put("fullName", sp.getUser().getFullName());
                sr.put("xp", sp.getXp());
                sr.put("level", sp.getLevel());
                sr.put("avgMastery", avgMastery);
                sr.put("quizAttempts", attempts);
                sr.put("needsAssistance", avgMastery < 50 && attempts > 0);
                return sr;
            }).toList();

            Map<String, Object> row = new HashMap<>();
            row.put("id", c.getId());
            row.put("name", c.getName());
            row.put("inviteCode", c.getInviteCode());
            row.put("boardName", c.getBoard() != null ? c.getBoard().getName() : null);
            row.put("className", c.getAcademicClass() != null ? c.getAcademicClass().getName() : null);
            row.put("studentCount", members.size());
            row.put("students", studentRows);
            row.put("assignments", assignmentRepo.findByClassroomIdOrderByCreatedAtDesc(c.getId()));
            return row;
        }).toList();
    }

    @PostMapping("/classrooms")
    public Classroom createClassroom(@RequestBody Map<String, Object> body) {
        TeacherProfile tp = currentTeacher();
        Classroom c = new Classroom();
        c.setTeacher(tp);
        c.setName((String) body.get("name"));
        c.setInviteCode("CLS-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        if (body.get("boardId") instanceof Number bid) boardRepo.findById(bid.longValue()).ifPresent(c::setBoard);
        if (body.get("classId") instanceof Number cid) classRepo.findById(cid.longValue()).ifPresent(c::setAcademicClass);
        return classroomRepo.save(c);
    }

    @PostMapping("/classrooms/{classroomId}/add-student")
    @Transactional
    public Map<String, Object> addStudent(@PathVariable Long classroomId, @RequestBody Map<String, String> body) {
        Classroom c = classroomRepo.findById(classroomId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Classroom not found"));
        String code = body.getOrDefault("studentCode", "").trim();
        StudentProfile sp = studentRepo.findByStudentCodeIgnoreCase(code)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found with code: " + code));
        if (csRepo.existsByClassroomIdAndStudentId(classroomId, sp.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "Student is already enrolled in this classroom");
        }
        ClassroomStudent cs = new ClassroomStudent();
        cs.setClassroom(c);
        cs.setStudent(sp);
        csRepo.save(cs);
        return Map.of("added", true, "studentName", sp.getUser().getFullName(), "classroom", c.getName());
    }

    @PostMapping("/assignments")
    @Transactional
    public Assignment createAssignment(@RequestBody Map<String, Object> body) {
        TeacherProfile tp = currentTeacher();
        Long classroomId = ((Number) body.get("classroomId")).longValue();
        Classroom c = classroomRepo.findById(classroomId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Classroom not found"));
        Assignment a = new Assignment();
        a.setClassroom(c);
        a.setTeacher(tp);
        a.setTitle((String) body.get("title"));
        a.setDescription((String) body.get("description"));
        a.setAssignmentType((String) body.getOrDefault("assignmentType", "HOMEWORK"));
        if (body.get("topicId") instanceof Number tid) topicRepo.findById(tid.longValue()).ifPresent(a::setTopic);
        if (body.get("quizId") instanceof Number qid) quizRepo.findById(qid.longValue()).ifPresent(a::setQuiz);
        if (body.get("dueDate") instanceof String ds && !ds.isBlank()) a.setDueDate(LocalDate.parse(ds));
        a = assignmentRepo.save(a);

        // Notify enrolled students
        for (ClassroomStudent cs : csRepo.findByClassroomId(classroomId)) {
            if (cs.getStudent().isNotificationsEnabled()) {
                Notification n = new Notification();
                n.setUser(cs.getStudent().getUser());
                n.setTitle("New Assignment: " + a.getTitle());
                n.setBody("Assigned by " + tp.getUser().getFullName() + " in " + c.getName());
                n.setCategory("ASSIGNMENT");
                notificationRepo.save(n);
            }
        }
        return a;
    }
}
