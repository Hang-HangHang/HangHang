package com.example.smartlearning.web.controller;

import com.example.smartlearning.common.dto.response.ApiResponse;
import com.example.smartlearning.common.entity.LearningReport;
import com.example.smartlearning.system.service.LearningReportService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/report")
public class LearningReportController {

    private final LearningReportService learningReportService;

    public LearningReportController(LearningReportService learningReportService) {
        this.learningReportService = learningReportService;
    }

    @GetMapping("/analyze/{studentId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> analyzePerformance(
            @PathVariable Long studentId,
            @RequestParam(required = false) Long courseId) {
        try {
            Map<String, Object> analysis = learningReportService.analyzeStudentPerformance(studentId, courseId);
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }

    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<LearningReport>> generateReport(
            @RequestParam Long studentId,
            @RequestParam(required = false) Long courseId) {
        try {
            LearningReport report = learningReportService.generateReport(studentId, courseId);
            return ResponseEntity.ok(ApiResponse.success("报告生成成功", report));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<ApiResponse<List<LearningReport>>> getStudentReports(@PathVariable Long studentId) {
        try {
            List<LearningReport> reports = learningReportService.getStudentReports(studentId);
            return ResponseEntity.ok(ApiResponse.success(reports));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/student/{studentId}/subject/{subjectName}")
    public ResponseEntity<ApiResponse<List<LearningReport>>> getStudentReportsBySubject(
            @PathVariable Long studentId, @PathVariable String subjectName) {
        try {
            List<LearningReport> reports = learningReportService.getStudentReportsBySubject(studentId, subjectName);
            return ResponseEntity.ok(ApiResponse.success(reports));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/analyze/{studentId}/subject/{subjectName}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> analyzePerformanceBySubject(
            @PathVariable Long studentId, @PathVariable String subjectName) {
        try {
            Map<String, Object> analysis = learningReportService.analyzeStudentPerformanceBySubject(studentId, subjectName);
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @PostMapping("/generate/subject")
    public ResponseEntity<ApiResponse<LearningReport>> generateReportBySubject(
            @RequestParam Long studentId,
            @RequestParam String subjectName) {
        try {
            LearningReport report = learningReportService.generateReportBySubject(studentId, subjectName);
            return ResponseEntity.ok(ApiResponse.success("报告生成成功", report));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @PostMapping("/generate/exam")
    public ResponseEntity<ApiResponse<LearningReport>> generateReportByExam(
            @RequestParam Long studentId,
            @RequestParam Long examId) {
        try {
            LearningReport report = learningReportService.generateReportByExam(studentId, examId);
            return ResponseEntity.ok(ApiResponse.success("报告生成成功", report));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<LearningReport>> getReportById(@PathVariable Long id) {
        try {
            LearningReport report = learningReportService.getReportById(id);
            return ResponseEntity.ok(ApiResponse.success(report));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(404, e.getMessage()));
        }
    }

    @GetMapping("/{id}/export")
    public ResponseEntity<byte[]> exportReportToWord(@PathVariable Long id) {
        try {
            byte[] reportData = learningReportService.exportReportToWord(id);
            
            String filename = "学习诊断报告_" + id + ".docx";
            String encodedFilename = URLEncoder.encode(filename, StandardCharsets.UTF_8)
                    .replace("+", "%20");
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.wordprocessingml.document"));
            headers.setContentDispositionFormData("attachment", encodedFilename);
            headers.add("Access-Control-Expose-Headers", "Content-Disposition");
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(reportData);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/realtime/{studentId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRealTimeAnalysis(@PathVariable Long studentId) {
        try {
            Map<String, Object> analysis = learningReportService.getRealTimeAnalysis(studentId);
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }

    @GetMapping("/class/{classId}/analysis")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getClassAnalysis(@PathVariable Long classId) {
        try {
            Map<String, Object> analysis = learningReportService.analyzeClassPerformance(classId);
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }

    @GetMapping("/class/{classId}/scores")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getClassScores(@PathVariable Long classId) {
        try {
            Map<String, Object> scores = learningReportService.getClassScores(classId);
            return ResponseEntity.ok(ApiResponse.success(scores));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }

    @GetMapping("/teacher/{teacherId}/suggestions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTeacherSuggestions(@PathVariable Long teacherId) {
        try {
            List<Map<String, Object>> suggestions = learningReportService.getTeacherSuggestions(teacherId);
            return ResponseEntity.ok(ApiResponse.success(suggestions));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
}