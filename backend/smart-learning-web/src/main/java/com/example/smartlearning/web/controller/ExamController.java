
package com.example.smartlearning.web.controller;

import com.example.smartlearning.common.dto.request.AnswerSubmitRequest;
import com.example.smartlearning.common.dto.request.ExamCreateRequest;
import com.example.smartlearning.common.dto.response.AnswerRecordWithKnowledgeDTO;
import com.example.smartlearning.common.dto.response.ApiResponse;
import com.example.smartlearning.common.entity.AnswerRecord;
import com.example.smartlearning.common.entity.Exam;
import com.example.smartlearning.common.entity.Question;
import com.example.smartlearning.system.service.ExamService;
import javax.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/exam")
public class ExamController {
    
    private final ExamService examService;
    
    public ExamController(ExamService examService) {
        this.examService = examService;
    }
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<Exam>>> getAllExams() {
        try {
            List<Exam> exams = examService.getAllExams();
            return ResponseEntity.ok(ApiResponse.success(exams));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @PostMapping("/create")
    public ResponseEntity<ApiResponse<Exam>> createExam(@Valid @RequestBody ExamCreateRequest request, 
                                                        @RequestParam Long teacherId) {
        try {
            Exam exam = examService.createExam(request, teacherId);
            return ResponseEntity.ok(ApiResponse.success("创建成功", exam));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Exam>> getExam(@PathVariable Long id) {
        try {
            Exam exam = examService.getExamById(id);
            return ResponseEntity.ok(ApiResponse.success(exam));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(404, e.getMessage()));
        }
    }
    
    @GetMapping("/teacher/{teacherId}")
    public ResponseEntity<ApiResponse<List<Exam>>> getExamsByTeacher(@PathVariable Long teacherId) {
        try {
            List<Exam> exams = examService.getExamsByTeacher(teacherId);
            return ResponseEntity.ok(ApiResponse.success(exams));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/{id}/questions")
    public ResponseEntity<ApiResponse<List<Question>>> getExamQuestions(@PathVariable("id") Long id) {
        try {
            List<Question> questions = examService.getExamQuestions(id);
            return ResponseEntity.ok(ApiResponse.success(questions));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @PostMapping("/submit")
    public ResponseEntity<ApiResponse<Map<String, Object>>> submitAnswers(@Valid @RequestBody AnswerSubmitRequest request,
                                                                          @RequestParam("studentId") Long studentId) {
        try {
            Map<String, Object> result = examService.submitAnswers(request, studentId);
            return ResponseEntity.ok(ApiResponse.success("提交成功", result));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/student/{studentId}/records")
    public ResponseEntity<ApiResponse<List<AnswerRecordWithKnowledgeDTO>>> getStudentRecords(@PathVariable("studentId") Long studentId) {
        try {
            List<AnswerRecordWithKnowledgeDTO> records = ((com.example.smartlearning.system.service.impl.ExamServiceImpl) examService).getStudentRecordsWithKnowledge(studentId);
            return ResponseEntity.ok(ApiResponse.success(records));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/student/{studentId}/exams")
    public ResponseEntity<ApiResponse<List<Exam>>> getStudentExams(@PathVariable("studentId") Long studentId) {
        try {
            List<Exam> exams = examService.getStudentExams(studentId);
            return ResponseEntity.ok(ApiResponse.success(exams));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/student/{studentId}/exam/{examId}/records")
    public ResponseEntity<ApiResponse<List<AnswerRecordWithKnowledgeDTO>>> getStudentExamRecords(
            @PathVariable("studentId") Long studentId, @PathVariable("examId") Long examId) {
        try {
            List<AnswerRecordWithKnowledgeDTO> records = examService.getStudentExamRecords(studentId, examId);
            return ResponseEntity.ok(ApiResponse.success(records));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/subject/{subjectName}")
    public ResponseEntity<ApiResponse<List<Exam>>> getExamsBySubject(@PathVariable String subjectName) {
        try {
            List<Exam> exams = examService.getExamsBySubject(subjectName);
            return ResponseEntity.ok(ApiResponse.success(exams));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/teacher/{teacherId}/subject/{subjectName}")
    public ResponseEntity<ApiResponse<List<Exam>>> getExamsByTeacherAndSubject(
            @PathVariable Long teacherId, @PathVariable String subjectName) {
        try {
            List<Exam> exams = examService.getExamsByTeacherAndSubject(teacherId, subjectName);
            return ResponseEntity.ok(ApiResponse.success(exams));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/student/{studentId}/exams-by-subject")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStudentExamsBySubject(@PathVariable Long studentId) {
        try {
            Map<String, Object> result = examService.getStudentExamsBySubject(studentId);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/teacher/{teacherId}/ungraded")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getUngradedExams(@PathVariable Long teacherId) {
        try {
            List<Map<String, Object>> result = examService.getUngradedExams(teacherId);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
}

