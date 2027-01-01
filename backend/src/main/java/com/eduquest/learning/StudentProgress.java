package com.eduquest.learning;

import com.eduquest.curriculum.Topic;
import com.eduquest.user.StudentProfile;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "student_progress", uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "topic_id"}))
public class StudentProgress {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentProfile student;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "topic_id", nullable = false)
    private Topic topic;

    private boolean lessonOpened = false;
    private boolean lessonCompleted = false;
    private int timeSpentSeconds = 0;

    @Column(columnDefinition = "TEXT")
    private String sectionsCompletedJson = "[]";

    private Instant lastAccessedAt = Instant.now();

    public Long getId() { return id; }
    public StudentProfile getStudent() { return student; }
    public void setStudent(StudentProfile student) { this.student = student; }
    public Topic getTopic() { return topic; }
    public void setTopic(Topic topic) { this.topic = topic; }
    public boolean isLessonOpened() { return lessonOpened; }
    public void setLessonOpened(boolean lessonOpened) { this.lessonOpened = lessonOpened; }
    public boolean isLessonCompleted() { return lessonCompleted; }
    public void setLessonCompleted(boolean lessonCompleted) { this.lessonCompleted = lessonCompleted; }
    public int getTimeSpentSeconds() { return timeSpentSeconds; }
    public void setTimeSpentSeconds(int timeSpentSeconds) { this.timeSpentSeconds = timeSpentSeconds; }
    public String getSectionsCompletedJson() { return sectionsCompletedJson; }
    public void setSectionsCompletedJson(String sectionsCompletedJson) { this.sectionsCompletedJson = sectionsCompletedJson; }
    public Instant getLastAccessedAt() { return lastAccessedAt; }
    public void setLastAccessedAt(Instant lastAccessedAt) { this.lastAccessedAt = lastAccessedAt; }
}
