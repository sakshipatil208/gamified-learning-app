package com.eduquest.learning;

import com.eduquest.curriculum.Topic;
import com.eduquest.user.StudentProfile;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "topic_mastery", uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "topic_id"}))
public class TopicMastery {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentProfile student;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "topic_id", nullable = false)
    private Topic topic;

    private double masteryScore = 0.0;
    private String masteryLevel = "NOT_STARTED"; // NOT_STARTED, EXPLORING, PRACTICING, MASTERED
    private double bestQuizPercentage = 0.0;
    private int attemptsCount = 0;
    private Instant nextRevisionAt;
    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public StudentProfile getStudent() { return student; }
    public void setStudent(StudentProfile student) { this.student = student; }
    public Topic getTopic() { return topic; }
    public void setTopic(Topic topic) { this.topic = topic; }
    public double getMasteryScore() { return masteryScore; }
    public void setMasteryScore(double masteryScore) { this.masteryScore = masteryScore; }
    public String getMasteryLevel() { return masteryLevel; }
    public void setMasteryLevel(String masteryLevel) { this.masteryLevel = masteryLevel; }
    public double getBestQuizPercentage() { return bestQuizPercentage; }
    public void setBestQuizPercentage(double bestQuizPercentage) { this.bestQuizPercentage = bestQuizPercentage; }
    public int getAttemptsCount() { return attemptsCount; }
    public void setAttemptsCount(int attemptsCount) { this.attemptsCount = attemptsCount; }
    public Instant getNextRevisionAt() { return nextRevisionAt; }
    public void setNextRevisionAt(Instant nextRevisionAt) { this.nextRevisionAt = nextRevisionAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
