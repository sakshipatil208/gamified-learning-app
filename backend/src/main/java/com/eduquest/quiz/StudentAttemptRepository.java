package com.eduquest.quiz;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudentAttemptRepository extends JpaRepository<StudentAttempt, Long> {
    List<StudentAttempt> findByStudentIdOrderBySubmittedAtDesc(Long studentId);
    List<StudentAttempt> findByQuizIdOrderBySubmittedAtDesc(Long quizId);
}
