package com.example.smartlearning.common.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuestionWithKnowledgePointDTO {
    private Long id;
    private Long courseId;
    private Long knowledgePointId;
    private String knowledgePointName;
    private String content;
    private String type;
    private String options;
    private String answer;
    private String analysis;
    private Integer difficulty;
}
