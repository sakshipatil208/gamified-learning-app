package com.eduquest.gamification;

import com.eduquest.user.StudentProfile;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "student_achievements", uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "achievement_id"}))
public class StudentAchievement {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "student_id", nullable = false)
    private StudentProfile student;

    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "achievement_id", nullable = false)
    private Achievement achievement;

    private Instant unlockedAt = Instant.now();

    public Long getId() { return id; }
    public StudentProfile getStudent() { return student; }
    public void setStudent(StudentProfile student) { this.student = student; }
    public Achievement getAchievement() { return achievement; }
    public void setAchievement(Achievement achievement) { this.achievement = achievement; }
    public Instant getUnlockedAt() { return unlockedAt; }
}
