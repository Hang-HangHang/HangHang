package com.example.smartlearning.system.repository;

import com.example.smartlearning.common.entity.AnswerRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnswerRecordRepository extends JpaRepository<AnswerRecord, Long> {
    List<AnswerRecord> findByStudentId(Long studentId);
    List<AnswerRecord> findByExamId(Long examId);
    List<AnswerRecord> findByStudentIdAndExamId(Long studentId, Long examId);
    List<AnswerRecord> findByStudentIdAndCorrect(Long studentId, Boolean correct);
}