package com.example.smartlearning.web.controller;

import com.example.smartlearning.common.dto.response.ApiResponse;
import com.example.smartlearning.common.entity.Course;
import com.example.smartlearning.common.entity.KnowledgePoint;
import com.example.smartlearning.system.repository.CourseRepository;
import com.example.smartlearning.system.repository.KnowledgePointRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/course")
public class CourseController {
    
    private final CourseRepository courseRepository;
    private final KnowledgePointRepository knowledgePointRepository;
    
    public CourseController(CourseRepository courseRepository, KnowledgePointRepository knowledgePointRepository) {
        this.courseRepository = courseRepository;
        this.knowledgePointRepository = knowledgePointRepository;
    }
    
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<Course>>> listCourses() {
        try {
            List<Course> courses = courseRepository.findAll();
            return ResponseEntity.ok(ApiResponse.success(courses));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Course>> getCourse(@PathVariable Long id) {
        try {
            Course course = courseRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("课程不存在"));
            return ResponseEntity.ok(ApiResponse.success(course));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(404, e.getMessage()));
        }
    }
    
    @GetMapping("/{id}/knowledge-points")
    public ResponseEntity<ApiResponse<List<KnowledgePoint>>> getKnowledgePoints(@PathVariable Long id) {
        try {
            List<KnowledgePoint> points = knowledgePointRepository.findByCourseId(id);
            return ResponseEntity.ok(ApiResponse.success(points));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
    
    @PostMapping("/create")
    public ResponseEntity<ApiResponse<Course>> createCourse(@RequestBody Course course) {
        try {
            Course saved = courseRepository.save(course);
            return ResponseEntity.ok(ApiResponse.success("创建成功", saved));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, e.getMessage()));
        }
    }
}
