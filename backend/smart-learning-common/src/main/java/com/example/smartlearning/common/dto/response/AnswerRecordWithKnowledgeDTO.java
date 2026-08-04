package com.example.smartlearning.common.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnswerRecordWithKnowledgeDTO {
    private Long id;
    private Long examId;
    private Long questionId;
    private Long studentId;
    private String answer;
    private Boolean correct;
    private Integer score;
    private LocalDateTime createdAt;
    private String knowledgePointName;
    private String correctAnswer;
    private String questionContent;
}