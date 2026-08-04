
package com.example.smartlearning.common.entity;

import javax.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "learning_reports")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LearningReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "student_id", nullable = false)
    private Long studentId;
    
    @Column(name = "course_id")
    private Long courseId;
    
    @Column(name = "exam_id")
    private Long examId;
    
    @Column(columnDefinition = "TEXT")
    private String weakPoints;
    
    @Column(columnDefinition = "TEXT")
    private String suggestions;
    
    @Column(columnDefinition = "TEXT")
    private String analysis;
    
    @Column(name = "subject_name")
    private String subjectName;
    
    @Column(name = "report_date")
    private LocalDateTime reportDate;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        reportDate = LocalDateTime.now();
    }
}


