
package com.example.smartlearning.system.service;

import com.example.smartlearning.common.dto.request.AnswerSubmitRequest;
import com.example.smartlearning.common.dto.request.ExamCreateRequest;
import com.example.smartlearning.common.dto.response.AnswerRecordWithKnowledgeDTO;
import com.example.smartlearning.common.entity.AnswerRecord;
import com.example.smartlearning.common.entity.Exam;
import com.example.smartlearning.common.entity.Question;

import java.util.List;
import java.util.Map;

public interface ExamService {
    Exam createExam(ExamCreateRequest request, Long teacherId);
    Exam getExamById(Long id);
    List<Exam> getAllExams();
    List<Exam> getExamsByTeacher(Long teacherId);
    Map<String, Object> submitAnswers(AnswerSubmitRequest request, Long studentId);
    List<Question> getExamQuestions(Long examId);
    List<AnswerRecordWithKnowledgeDTO> getStudentExamRecords(Long studentId, Long examId);
    List<AnswerRecord> getStudentRecords(Long studentId);
    List<Exam> getStudentExams(Long studentId);
    List<Exam> getExamsBySubject(String subjectName);
    List<Exam> getExamsByTeacherAndSubject(Long teacherId, String subjectName);
    Map<String, Object> getStudentExamsBySubject(Long studentId);
    List<Map<String, Object>> getUngradedExams(Long teacherId);
}

