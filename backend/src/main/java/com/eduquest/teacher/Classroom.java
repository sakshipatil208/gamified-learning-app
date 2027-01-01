package com.eduquest.teacher;

import com.eduquest.curriculum.AcademicClass;
import com.eduquest.curriculum.EducationBoard;
import com.eduquest.user.TeacherProfile;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "classrooms")
public class Classroom {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "teacher_id", nullable = false)
    private TeacherProfile teacher;

    @Column(nullable = false) private String name;
    @Column(nullable = false, unique = true) private String inviteCode;

    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "board_id")
    private EducationBoard board;

    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "class_id")
    private AcademicClass academicClass;

    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public TeacherProfile getTeacher() { return teacher; }
    public void setTeacher(TeacherProfile teacher) { this.teacher = teacher; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getInviteCode() { return inviteCode; }
    public void setInviteCode(String inviteCode) { this.inviteCode = inviteCode; }
    public EducationBoard getBoard() { return board; }
    public void setBoard(EducationBoard board) { this.board = board; }
    public AcademicClass getAcademicClass() { return academicClass; }
    public void setAcademicClass(AcademicClass academicClass) { this.academicClass = academicClass; }
    public Instant getCreatedAt() { return createdAt; }
}
