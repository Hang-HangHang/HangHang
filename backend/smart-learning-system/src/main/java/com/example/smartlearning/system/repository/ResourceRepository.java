
package com.example.smartlearning.system.repository;

import com.example.smartlearning.common.entity.Resource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResourceRepository extends JpaRepository<Resource, Long> {
    List<Resource> findByCourseId(Long courseId);
    List<Resource> findByKnowledgePointId(Long knowledgePointId);
    List<Resource> findByType(String type);
    List<Resource> findByClassId(Long classId);
}

