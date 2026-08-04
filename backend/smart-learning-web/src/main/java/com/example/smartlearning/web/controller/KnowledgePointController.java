package com.example.smartlearning.web.controller;

import com.example.smartlearning.common.dto.response.ApiResponse;
import com.example.smartlearning.common.entity.KnowledgePoint;
import com.example.smartlearning.system.repository.KnowledgePointRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/knowledge")
public class KnowledgePointController {

    private final KnowledgePointRepository knowledgePointRepository;

    public KnowledgePointController(KnowledgePointRepository knowledgePointRepository) {
        this.knowledgePointRepository = knowledgePointRepository;
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<KnowledgePoint>>> list(@RequestParam(required = false) Long courseId) {
        List<KnowledgePoint> points;
        if (courseId != null) {
            points = knowledgePointRepository.findByCourseId(courseId);
        } else {
            points = knowledgePointRepository.findAll();
        }
        return ResponseEntity.ok(ApiResponse.success(points));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<KnowledgePoint>> getById(@PathVariable Long id) {
        return knowledgePointRepository.findById(id)
                .map(k -> ResponseEntity.ok(ApiResponse.success(k)))
                .orElse(ResponseEntity.ok(ApiResponse.error(404, "知识点不存在")));
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<KnowledgePoint>> create(@RequestBody Map<String, Object> request) {
        Long courseId = ((Number) request.get("courseId")).longValue();
        String name = (String) request.get("name");
        
        if (courseId == null) {
            return ResponseEntity.ok(ApiResponse.error(400, "课程ID不能为空"));
        }
        if (name == null || name.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "知识点名称不能为空"));
        }

        KnowledgePoint point = new KnowledgePoint();
        point.setCourseId(courseId);
        point.setName(name);
        point.setDescription((String) request.get("description"));
        
        if (request.containsKey("parentId")) {
            point.setParentId(((Number) request.get("parentId")).longValue());
        }

        KnowledgePoint saved = knowledgePointRepository.save(point);
        return ResponseEntity.ok(ApiResponse.success("创建成功", saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<KnowledgePoint>> update(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        return knowledgePointRepository.findById(id)
                .map(existing -> {
                    if (request.containsKey("name")) {
                        existing.setName((String) request.get("name"));
                    }
                    if (request.containsKey("description")) {
                        existing.setDescription((String) request.get("description"));
                    }
                    if (request.containsKey("parentId")) {
                        existing.setParentId(((Number) request.get("parentId")).longValue());
                    }
                    KnowledgePoint updated = knowledgePointRepository.save(existing);
                    return ResponseEntity.ok(ApiResponse.success("更新成功", updated));
                })
                .orElse(ResponseEntity.ok(ApiResponse.error(404, "知识点不存在")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (knowledgePointRepository.existsById(id)) {
            knowledgePointRepository.deleteById(id);
            return ResponseEntity.ok(ApiResponse.success(null));
        }
        return ResponseEntity.ok(ApiResponse.error(404, "知识点不存在"));
    }

    @GetMapping("/tree/{courseId}")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTree(@PathVariable Long courseId) {
        List<KnowledgePoint> points = knowledgePointRepository.findByCourseId(courseId);
        List<Map<String, Object>> tree = buildTree(points, null);
        return ResponseEntity.ok(ApiResponse.success(tree));
    }

    private List<Map<String, Object>> buildTree(List<KnowledgePoint> allPoints, Long parentId) {
        return allPoints.stream()
                .filter(p -> parentId == null ? p.getParentId() == null : 
                        (p.getParentId() != null && p.getParentId().equals(parentId)))
                .map(p -> {
                    Map<String, Object> node = new HashMap<>();
                    node.put("id", p.getId());
                    node.put("name", p.getName());
                    node.put("description", p.getDescription());
                    node.put("children", buildTree(allPoints, p.getId()));
                    return node;
                })
                .toList();
    }
}