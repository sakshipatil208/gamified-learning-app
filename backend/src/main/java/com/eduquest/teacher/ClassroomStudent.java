package com.eduquest.teacher;

import com.eduquest.user.StudentProfile;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "classroom_students", uniqueConstraints = @UniqueConstraint(columnNames = {"classroom_id", "student_id"}))
public class ClassroomStudent {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "classroom_id", nullable = false)
    private Classroom classroom;

    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "student_id", nullable = false)
    private StudentProfile student;

    private Instant joinedAt = Instant.now();

    public Long getId() { return id; }
    public Classroom getClassroom() { return classroom; }
    public void setClassroom(Classroom classroom) { this.classroom = classroom; }
    public StudentProfile getStudent() { return student; }
    public void setStudent(StudentProfile student) { this.student = student; }
    public Instant getJoinedAt() { return joinedAt; }
}
