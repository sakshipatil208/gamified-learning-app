package com.eduquest.user;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "parent_child_links", uniqueConstraints = @UniqueConstraint(columnNames = {"parent_id", "student_id"}))
public class ParentChildLink {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "parent_id", nullable = false)
    private ParentProfile parent;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentProfile student;

    private boolean verified = true;
    private String relationshipLabel = "Parent";
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public ParentProfile getParent() { return parent; }
    public void setParent(ParentProfile parent) { this.parent = parent; }
    public StudentProfile getStudent() { return student; }
    public void setStudent(StudentProfile student) { this.student = student; }
    public boolean isVerified() { return verified; }
    public void setVerified(boolean verified) { this.verified = verified; }
    public String getRelationshipLabel() { return relationshipLabel; }
    public void setRelationshipLabel(String relationshipLabel) { this.relationshipLabel = relationshipLabel; }
    public Instant getCreatedAt() { return createdAt; }
}
