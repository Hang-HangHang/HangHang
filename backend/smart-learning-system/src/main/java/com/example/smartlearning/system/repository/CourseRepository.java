
package com.example.smartlearning.system.repository;

import com.example.smartlearning.common.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByNameContaining(String name);
    java.util.Optional<Course> findByName(String name);
}

