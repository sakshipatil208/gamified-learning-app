package com.eduquest.gamification;

import com.eduquest.user.StudentProfile;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "learning_streaks")
public class LearningStreak {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY) @JoinColumn(name = "student_id", nullable = false, unique = true)
    private StudentProfile student;

    private int currentStreak = 0;
    private int longestStreak = 0;
    private LocalDate lastActivityDate;

    public Long getId() { return id; }
    public StudentProfile getStudent() { return student; }
    public void setStudent(StudentProfile student) { this.student = student; }
    public int getCurrentStreak() { return currentStreak; }
    public void setCurrentStreak(int currentStreak) { this.currentStreak = currentStreak; }
    public int getLongestStreak() { return longestStreak; }
    public void setLongestStreak(int longestStreak) { this.longestStreak = longestStreak; }
    public LocalDate getLastActivityDate() { return lastActivityDate; }
    public void setLastActivityDate(LocalDate lastActivityDate) { this.lastActivityDate = lastActivityDate; }
}
