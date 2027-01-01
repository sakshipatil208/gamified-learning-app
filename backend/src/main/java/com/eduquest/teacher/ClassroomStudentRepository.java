package com.eduquest.teacher;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ClassroomStudentRepository extends JpaRepository<ClassroomStudent, Long> {
    List<ClassroomStudent> findByClassroomId(Long classroomId);
    List<ClassroomStudent> findByStudentId(Long studentId);
    boolean existsByClassroomIdAndStudentId(Long classroomId, Long studentId);
}
