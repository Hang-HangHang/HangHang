package com.example.smartlearning.web.controller;

import com.example.smartlearning.common.dto.response.ApiResponse;
import com.example.smartlearning.common.entity.Resource;
import com.example.smartlearning.common.entity.User;
import com.example.smartlearning.system.repository.ResourceRepository;
import com.example.smartlearning.system.repository.UserRepository;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/resource")
public class ResourceController {

    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;
    private static final String UPLOAD_DIR = "uploads";

    public ResourceController(ResourceRepository resourceRepository, UserRepository userRepository) {
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
        File uploadDir = new File(UPLOAD_DIR);
        if (!uploadDir.exists()) {
            uploadDir.mkdirs();
        }
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<Resource>>> list(
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Long classId) {
        List<Resource> resources;
        if (classId != null) {
            resources = resourceRepository.findByClassId(classId);
        } else if (courseId != null) {
            resources = resourceRepository.findByCourseId(courseId);
        } else if (type != null && !type.isEmpty()) {
            resources = resourceRepository.findByType(type);
        } else {
            resources = resourceRepository.findAll();
        }
        return ResponseEntity.ok(ApiResponse.success(resources));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<ApiResponse<List<Resource>>> getStudentResources(@PathVariable Long studentId) {
        List<Resource> allResources = resourceRepository.findAll();
        
        Long studentClassId = userRepository.findById(studentId)
                .map(User::getClassId)
                .orElse(null);
        
        List<Resource> visibleResources = allResources.stream()
                .filter(r -> r.getClassId() == null || (studentClassId != null && studentClassId.equals(r.getClassId())))
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(ApiResponse.success(visibleResources));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Resource>> getById(@PathVariable Long id) {
        return resourceRepository.findById(id)
                .map(r -> ResponseEntity.ok(ApiResponse.success(r)))
                .orElse(ResponseEntity.ok(ApiResponse.error(404, "资源不存在")));
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<org.springframework.core.io.Resource> download(@PathVariable Long id) {
        Optional<Resource> resourceOpt = resourceRepository.findById(id);
        if (resourceOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Resource resource = resourceOpt.get();
        try {
            Path filePath = Paths.get(resource.getFilePath());
            if (!Files.exists(filePath)) {
                return ResponseEntity.notFound().build();
            }
            org.springframework.core.io.Resource springResource = new FileSystemResource(filePath);
            String fileName = resource.getName();
            String contentType = Files.probeContentType(filePath);
            
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType != null ? contentType : "application/octet-stream"))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                    .body(springResource);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<Resource>> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) Long classId,
            @RequestParam(required = false) String description) {
        
        if (file.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "请选择要上传的文件"));
        }

        try {
            String originalFileName = file.getOriginalFilename();
            String extension = "";
            if (originalFileName != null && originalFileName.contains(".")) {
                extension = originalFileName.substring(originalFileName.lastIndexOf("."));
            }
            
            String newFileName = UUID.randomUUID().toString() + extension;
            Path filePath = Paths.get(UPLOAD_DIR, newFileName);
            Files.copy(file.getInputStream(), filePath);

            String fileType = getFileType(extension);

            Resource resource = new Resource();
            resource.setName(originalFileName);
            resource.setType(fileType);
            resource.setFilePath(filePath.toString());
            resource.setDescription(description);
            if (courseId != null) {
                resource.setCourseId(courseId);
            }
            if (classId != null) {
                resource.setClassId(classId);
            }

            Resource saved = resourceRepository.save(resource);
            return ResponseEntity.ok(ApiResponse.success("上传成功", saved));
        } catch (IOException e) {
            return ResponseEntity.ok(ApiResponse.error(500, "文件上传失败：" + e.getMessage()));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<Resource>> create(@RequestBody Map<String, Object> request) {
        String name = (String) request.get("name");
        String type = (String) request.get("type");
        String filePath = (String) request.get("filePath");
        
        if (name == null || name.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "资源名称不能为空"));
        }
        if (type == null || type.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "资源类型不能为空"));
        }
        if (filePath == null || filePath.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "文件路径不能为空"));
        }

        Resource resource = new Resource();
        resource.setName(name);
        resource.setType(type);
        resource.setFilePath(filePath);
        resource.setDescription((String) request.get("description"));

        if (request.containsKey("courseId")) {
            resource.setCourseId(((Number) request.get("courseId")).longValue());
        }
        if (request.containsKey("knowledgePointId")) {
            resource.setKnowledgePointId(((Number) request.get("knowledgePointId")).longValue());
        }

        Resource saved = resourceRepository.save(resource);
        return ResponseEntity.ok(ApiResponse.success("创建成功", saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Resource>> update(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        return resourceRepository.findById(id)
                .map(existing -> {
                    if (request.containsKey("name")) {
                        existing.setName((String) request.get("name"));
                    }
                    if (request.containsKey("description")) {
                        existing.setDescription((String) request.get("description"));
                    }
                    Resource updated = resourceRepository.save(existing);
                    return ResponseEntity.ok(ApiResponse.success("更新成功", updated));
                })
                .orElse(ResponseEntity.ok(ApiResponse.error(404, "资源不存在")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Optional<Resource> resourceOpt = resourceRepository.findById(id);
        if (resourceOpt.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(404, "资源不存在"));
        }
        
        Resource resource = resourceOpt.get();
        try {
            Path filePath = Paths.get(resource.getFilePath());
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // 忽略删除文件失败
        }
        resourceRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    private String getFileType(String extension) {
        if (extension == null) return "other";
        switch (extension.toLowerCase()) {
            case ".pdf": return "pdf";
            case ".doc":
            case ".docx": return "document";
            case ".mp4":
            case ".avi":
            case ".mov": return "video";
            case ".jpg":
            case ".jpeg":
            case ".png":
            case ".gif": return "image";
            case ".zip":
            case ".rar": return "archive";
            default: return "other";
        }
    }
}