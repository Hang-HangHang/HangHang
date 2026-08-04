package com.example.smartlearning.system.repository;

import com.example.smartlearning.common.entity.Menu;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MenuRepository extends JpaRepository<Menu, Long> {
    List<Menu> findByDeleted(Boolean deleted);
    List<Menu> findByParentId(Long parentId);
}