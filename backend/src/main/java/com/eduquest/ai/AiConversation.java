package com.eduquest.ai;

import com.eduquest.curriculum.Topic;
import com.eduquest.user.StudentProfile;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "ai_conversations")
public class AiConversation {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "student_id", nullable = false)
    private StudentProfile student;

    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "topic_id")
    private Topic topic;

    private String language = "en";
    private String role = "USER"; // USER, ASSISTANT

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    private String safetyFlag = "SAFE";
    private String providerUsed = "local-safe-tutor";
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public StudentProfile getStudent() { return student; }
    public void setStudent(StudentProfile student) { this.student = student; }
    public Topic getTopic() { return topic; }
    public void setTopic(Topic topic) { this.topic = topic; }
    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getSafetyFlag() { return safetyFlag; }
    public void setSafetyFlag(String safetyFlag) { this.safetyFlag = safetyFlag; }
    public String getProviderUsed() { return providerUsed; }
    public void setProviderUsed(String providerUsed) { this.providerUsed = providerUsed; }
    public Instant getCreatedAt() { return createdAt; }
}
