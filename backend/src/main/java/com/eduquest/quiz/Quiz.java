package com.eduquest.quiz;

import com.eduquest.curriculum.*;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "quizzes")
public class Quiz {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    private String quizType = "TOPIC_QUIZ"; // TOPIC_QUIZ, CHAPTER_TEST, SUBJECT_EXAM, WEEKLY, MONTHLY, MOCK, BOARD_PREP

    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "board_id")
    private EducationBoard board;

    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "class_id")
    private AcademicClass academicClass;

    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "subject_id")
    private Subject subject;

    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "chapter_id")
    private Chapter chapter;

    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "topic_id")
    private Topic topic;

    private int durationMinutes = 15;
    private int totalMarks = 10;
    private int passingPercentage = 40;
    private boolean published = true;
    private Long createdByUserId;
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getQuizType() { return quizType; }
    public void setQuizType(String quizType) { this.quizType = quizType; }
    public EducationBoard getBoard() { return board; }
    public void setBoard(EducationBoard board) { this.board = board; }
    public AcademicClass getAcademicClass() { return academicClass; }
    public void setAcademicClass(AcademicClass academicClass) { this.academicClass = academicClass; }
    public Subject getSubject() { return subject; }
    public void setSubject(Subject subject) { this.subject = subject; }
    public Chapter getChapter() { return chapter; }
    public void setChapter(Chapter chapter) { this.chapter = chapter; }
    public Topic getTopic() { return topic; }
    public void setTopic(Topic topic) { this.topic = topic; }
    public int getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(int durationMinutes) { this.durationMinutes = durationMinutes; }
    public int getTotalMarks() { return totalMarks; }
    public void setTotalMarks(int totalMarks) { this.totalMarks = totalMarks; }
    public int getPassingPercentage() { return passingPercentage; }
    public void setPassingPercentage(int passingPercentage) { this.passingPercentage = passingPercentage; }
    public boolean isPublished() { return published; }
    public void setPublished(boolean published) { this.published = published; }
    public Long getCreatedByUserId() { return createdByUserId; }
    public void setCreatedByUserId(Long createdByUserId) { this.createdByUserId = createdByUserId; }
    public Instant getCreatedAt() { return createdAt; }
}
