package com.eduquest.teacher;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByClassroomIdOrderByCreatedAtDesc(Long classroomId);
    List<Assignment> findByTeacherIdOrderByCreatedAtDesc(Long teacherId);
}
