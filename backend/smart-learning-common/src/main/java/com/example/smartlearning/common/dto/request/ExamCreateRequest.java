
package com.example.smartlearning.common.dto.request;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExamCreateRequest {
    @NotNull(message = "课程ID不能为空")
    private Long courseId;
    
    private Long classId;
    
    @NotBlank(message = "标题不能为空")
    private String title;
    
    private String description;
    
    private Integer duration;
    
    private LocalDateTime startTime;
    
    private LocalDateTime endTime;
    
    private List<Long> questionIds;
    
    private String subjectName;
}

