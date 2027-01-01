package com.eduquest.gamification;

import com.eduquest.user.StudentProfile;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "rewards")
public class RewardTransaction {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "student_id", nullable = false)
    private StudentProfile student;

    @Column(nullable = false) private String sourceType;
    @Column(nullable = false) private String sourceKey;
    private int xpDelta;
    private int coinDelta;
    private String reason;
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public StudentProfile getStudent() { return student; }
    public void setStudent(StudentProfile student) { this.student = student; }
    public String getSourceType() { return sourceType; }
    public void setSourceType(String sourceType) { this.sourceType = sourceType; }
    public String getSourceKey() { return sourceKey; }
    public void setSourceKey(String sourceKey) { this.sourceKey = sourceKey; }
    public int getXpDelta() { return xpDelta; }
    public void setXpDelta(int xpDelta) { this.xpDelta = xpDelta; }
    public int getCoinDelta() { return coinDelta; }
    public void setCoinDelta(int coinDelta) { this.coinDelta = coinDelta; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public Instant getCreatedAt() { return createdAt; }
}
