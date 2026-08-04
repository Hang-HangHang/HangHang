package com.example.smartlearning.web.controller;

import com.example.smartlearning.common.dto.response.ApiResponse;
import com.example.smartlearning.common.dto.response.QuestionWithKnowledgePointDTO;
import com.example.smartlearning.common.entity.Question;
import com.example.smartlearning.system.repository.QuestionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/question")
public class QuestionController {
    
    private final QuestionRepository questionRepository;
    
    public QuestionController(QuestionRepository questionRepository) {
        this.questionRepository = questionRepository;
    }
    
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<QuestionWithKnowledgePointDTO>>> listQuestions(
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) String type) {
        try {
            List<QuestionWithKnowledgePointDTO> questions;
            if (courseId != null) {
                questions = questionRepository.findByCourseIdWithKnowledgePoint(courseId);
            } else if (type != null) {
                questions = questionRepository.findAllWithKnowledgePoint().stream()
                        .filter(q -> q.getType().equalsIgnoreCase(type))
                        .toList();
            } else {
                questions = questionRepository.findAllWithKnowledgePoint();
            }
            return ResponseEntity.ok(ApiResponse.success(questions));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<QuestionWithKnowledgePointDTO>>> searchQuestions(
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) Long knowledgePointId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String type) {
        try {
            List<QuestionWithKnowledgePointDTO> questions = questionRepository.searchQuestions(
                    courseId, knowledgePointId, keyword, type);
            return ResponseEntity.ok(ApiResponse.success(questions));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Question>> getQuestion(@PathVariable Long id) {
        try {
            Question question = questionRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("题目不存在"));
            return ResponseEntity.ok(ApiResponse.success(question));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(404, e.getMessage()));
        }
    }
    
    @PostMapping("/create")
    public ResponseEntity<ApiResponse<Question>> createQuestion(@RequestBody Question question) {
        try {
            if (question.getContent() == null || question.getContent().isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error(400, "题目内容不能为空"));
            }
            if (question.getType() == null || question.getType().isEmpty()) {
                question.setType("SINGLE_CHOICE");
            }
            Question saved = questionRepository.save(question);
            return ResponseEntity.ok(ApiResponse.success("创建成功", saved));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Question>> updateQuestion(
            @PathVariable Long id, @RequestBody Question question) {
        try {
            Question existing = questionRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("题目不存在"));
            
            if (question.getContent() != null) existing.setContent(question.getContent());
            if (question.getType() != null) existing.setType(question.getType());
            if (question.getOptions() != null) existing.setOptions(question.getOptions());
            if (question.getAnswer() != null) existing.setAnswer(question.getAnswer());
            if (question.getAnalysis() != null) existing.setAnalysis(question.getAnalysis());
            if (question.getDifficulty() != null) existing.setDifficulty(question.getDifficulty());
            if (question.getCourseId() != null) existing.setCourseId(question.getCourseId());
            if (question.getKnowledgePointId() != null) existing.setKnowledgePointId(question.getKnowledgePointId());
            
            Question saved = questionRepository.save(existing);
            return ResponseEntity.ok(ApiResponse.success("更新成功", saved));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteQuestion(@PathVariable Long id) {
        try {
            if (!questionRepository.existsById(id)) {
                return ResponseEntity.ok(ApiResponse.error(404, "题目不存在"));
            }
            questionRepository.deleteById(id);
            return ResponseEntity.ok(ApiResponse.success("删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
}
