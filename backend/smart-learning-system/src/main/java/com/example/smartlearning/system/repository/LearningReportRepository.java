
package com.example.smartlearning.system.repository;

import com.example.smartlearning.common.entity.LearningReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LearningReportRepository extends JpaRepository<LearningReport, Long> {
    List<LearningReport> findByStudentId(Long studentId);
    List<LearningReport> findByStudentIdAndCourseId(Long studentId, Long courseId);
    List<LearningReport> findByStudentIdAndSubjectName(Long studentId, String subjectName);
    List<LearningReport> findBySubjectName(String subjectName);
}

