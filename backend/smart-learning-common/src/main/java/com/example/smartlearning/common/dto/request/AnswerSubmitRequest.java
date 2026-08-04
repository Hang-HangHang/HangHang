
package com.example.smartlearning.common.dto.request;

import javax.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnswerSubmitRequest {
    @NotNull(message = "考试ID不能为空")
    private Long examId;
    
    @NotNull(message = "答案列表不能为空")
    private List<AnswerItem> answers;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AnswerItem {
        @NotNull(message = "题目ID不能为空")
        private Long questionId;
        
        private String answer;
    }
}

