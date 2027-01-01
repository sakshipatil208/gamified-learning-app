package com.eduquest.gamification;

import com.eduquest.user.StudentProfile;
import jakarta.persistence.*;

@Entity
@Table(name = "mission_progress", uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "mission_id", "period_key"}))
public class MissionProgress {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "student_id", nullable = false)
    private StudentProfile student;

    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "mission_id", nullable = false)
    private Mission mission;

    private int currentCount = 0;
    private boolean completed = false;
    private String periodKey;

    public Long getId() { return id; }
    public StudentProfile getStudent() { return student; }
    public void setStudent(StudentProfile student) { this.student = student; }
    public Mission getMission() { return mission; }
    public void setMission(Mission mission) { this.mission = mission; }
    public int getCurrentCount() { return currentCount; }
    public void setCurrentCount(int currentCount) { this.currentCount = currentCount; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public String getPeriodKey() { return periodKey; }
    public void setPeriodKey(String periodKey) { this.periodKey = periodKey; }
}
