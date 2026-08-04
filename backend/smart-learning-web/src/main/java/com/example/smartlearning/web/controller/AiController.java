
package com.example.smartlearning.web.controller;

import com.example.smartlearning.common.dto.request.DiagnosisRequest;
import com.example.smartlearning.common.dto.response.ApiResponse;
import com.example.smartlearning.system.service.AiService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {
    
    private final AiService aiService;
    
    public AiController(AiService aiService) {
        this.aiService = aiService;
    }
    
    @PostMapping("/diagnose")
    public ResponseEntity<ApiResponse<Map<String, String>>> diagnose(@RequestBody DiagnosisRequest request) {
        try {
            String result = aiService.diagnoseLearning(request.getStudentId(), request.getCourseId());
            Map<String, String> response = new HashMap<>();
            response.put("diagnosis", result);
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @PostMapping("/suggestion")
    public ResponseEntity<ApiResponse<Map<String, String>>> getSuggestion(@RequestBody Map<String, Long> request) {
        try {
            Long studentId = request.get("studentId");
            String result = aiService.generateSuggestion(studentId);
            Map<String, String> response = new HashMap<>();
            response.put("suggestion", result);
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @PostMapping("/analyze")
    public ResponseEntity<ApiResponse<Map<String, String>>> analyzeQuestion(@RequestBody Map<String, Long> request) {
        try {
            Long questionId = request.get("questionId");
            String result = aiService.analyzeQuestion(questionId);
            Map<String, String> response = new HashMap<>();
            response.put("analysis", result);
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @PostMapping(value = "/chat", produces = "application/json; charset=UTF-8")
    public ResponseEntity<ApiResponse<Map<String, String>>> chat(@RequestBody Map<String, String> request) {
        try {
            String question = request.get("message");
            String result = aiService.getAnswer(question);
            Map<String, String> response = new HashMap<>();
            response.put("content", result);
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(new MediaType("application", "json", StandardCharsets.UTF_8));
            return ResponseEntity.ok().headers(headers).body(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
}

