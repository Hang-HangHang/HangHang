
package com.example.smartlearning.service;

import com.example.smartlearning.dto.request.AiRequest;
import com.example.smartlearning.dto.response.AiResponse;

public interface AiService {
    AiResponse chat(AiRequest request);
    String diagnoseLearning(Long studentId, Long courseId);
    String generateSuggestion(Long studentId);
    String analyzeQuestion(Long questionId);
    String getAnswer(String question);
    String cleanResponse(String content);
}

