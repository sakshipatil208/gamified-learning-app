package com.eduquest.user;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ParentChildLinkRepository extends JpaRepository<ParentChildLink, Long> {
    List<ParentChildLink> findByParentId(Long parentId);
    List<ParentChildLink> findByStudentId(Long studentId);
    Optional<ParentChildLink> findByParentIdAndStudentId(Long parentId, Long studentId);
}
