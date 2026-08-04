
package com.example.smartlearning.system.repository;

import com.example.smartlearning.common.entity.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findByTeacherId(Long teacherId);
    List<Exam> findByCourseId(Long courseId);
    Exam findByTitle(String title);
}

