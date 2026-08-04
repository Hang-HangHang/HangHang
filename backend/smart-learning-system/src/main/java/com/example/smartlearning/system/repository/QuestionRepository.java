
package com.example.smartlearning.system.repository;

import com.example.smartlearning.common.dto.response.QuestionWithKnowledgePointDTO;
import com.example.smartlearning.common.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findByCourseId(Long courseId);
    List<Question> findByKnowledgePointId(Long knowledgePointId);
    List<Question> findByType(String type);
    
    @Query("SELECT new com.example.smartlearning.common.dto.response.QuestionWithKnowledgePointDTO(" +
           "q.id, q.courseId, q.knowledgePointId, kp.name, q.content, q.type, " +
           "q.options, q.answer, q.analysis, q.difficulty) " +
           "FROM Question q LEFT JOIN KnowledgePoint kp ON q.knowledgePointId = kp.id " +
           "WHERE q.courseId = :courseId")
    List<QuestionWithKnowledgePointDTO> findByCourseIdWithKnowledgePoint(@Param("courseId") Long courseId);
    
    @Query("SELECT new com.example.smartlearning.common.dto.response.QuestionWithKnowledgePointDTO(" +
           "q.id, q.courseId, q.knowledgePointId, kp.name, q.content, q.type, " +
           "q.options, q.answer, q.analysis, q.difficulty) " +
           "FROM Question q LEFT JOIN KnowledgePoint kp ON q.knowledgePointId = kp.id")
    List<QuestionWithKnowledgePointDTO> findAllWithKnowledgePoint();
    
    @Query("SELECT new com.example.smartlearning.common.dto.response.QuestionWithKnowledgePointDTO(" +
           "q.id, q.courseId, q.knowledgePointId, kp.name, q.content, q.type, " +
           "q.options, q.answer, q.analysis, q.difficulty) " +
           "FROM Question q LEFT JOIN KnowledgePoint kp ON q.knowledgePointId = kp.id " +
           "WHERE (:courseId IS NULL OR q.courseId = :courseId) " +
           "AND (:knowledgePointId IS NULL OR q.knowledgePointId = :knowledgePointId) " +
           "AND (:keyword IS NULL OR q.content LIKE %:keyword%) " +
           "AND (:type IS NULL OR q.type = :type)")
    List<QuestionWithKnowledgePointDTO> searchQuestions(
            @Param("courseId") Long courseId,
            @Param("knowledgePointId") Long knowledgePointId,
            @Param("keyword") String keyword,
            @Param("type") String type);
}

