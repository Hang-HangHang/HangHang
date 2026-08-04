
package com.example.smartlearning.repository;

import com.example.smartlearning.entity.ClassEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClassRepository extends JpaRepository<ClassEntity, Long> {
    List<ClassEntity> findByTeacherId(Long teacherId);
    java.util.Optional<ClassEntity> findByInviteCode(String inviteCode);
    ClassEntity findByName(String name);
}

