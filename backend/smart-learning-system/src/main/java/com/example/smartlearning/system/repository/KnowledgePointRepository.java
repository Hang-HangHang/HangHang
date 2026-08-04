
package com.example.smartlearning.system.repository;

import com.example.smartlearning.common.entity.KnowledgePoint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface KnowledgePointRepository extends JpaRepository<KnowledgePoint, Long> {
    List<KnowledgePoint> findByCourseId(Long courseId);
    List<KnowledgePoint> findByParentId(Long parentId);
    java.util.Optional<KnowledgePoint> findByName(String name);
}

