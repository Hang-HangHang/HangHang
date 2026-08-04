package com.example.smartlearning.system.service;

import com.example.smartlearning.common.entity.LearningReport;

import java.util.List;
import java.util.Map;

public interface LearningReportService {
    Map<String, Object> analyzeStudentPerformance(Long studentId, Long courseId);
    Map<String, Object> analyzeStudentPerformanceBySubject(Long studentId, String subjectName);
    LearningReport generateReport(Long studentId, Long courseId);
    LearningReport generateReportBySubject(Long studentId, String subjectName);
    LearningReport generateReportByExam(Long studentId, Long examId);
    List<LearningReport> getStudentReports(Long studentId);
    List<LearningReport> getStudentReportsBySubject(Long studentId, String subjectName);
    LearningReport getReportById(Long reportId);
    byte[] exportReportToWord(Long reportId);
    Map<String, Object> getRealTimeAnalysis(Long studentId);
    Map<String, Object> analyzeClassPerformance(Long classId);
    Map<String, Object> getClassScores(Long classId);
    List<Map<String, Object>> getTeacherSuggestions(Long teacherId);
}