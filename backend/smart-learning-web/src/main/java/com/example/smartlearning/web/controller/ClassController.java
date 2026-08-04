package com.example.smartlearning.web.controller;

import com.example.smartlearning.common.dto.response.ApiResponse;
import com.example.smartlearning.common.entity.ClassEntity;
import com.example.smartlearning.common.entity.User;
import com.example.smartlearning.system.repository.ClassRepository;
import com.example.smartlearning.system.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/class")
public class ClassController {

    private final ClassRepository classRepository;
    private final UserRepository userRepository;

    public ClassController(ClassRepository classRepository, UserRepository userRepository) {
        this.classRepository = classRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<ClassEntity>>> list() {
        List<ClassEntity> classes = classRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success(classes));
    }

    @GetMapping("/teacher/{teacherId}")
    public ResponseEntity<ApiResponse<List<ClassEntity>>> getByTeacher(@PathVariable Long teacherId) {
        List<ClassEntity> classes = classRepository.findByTeacherId(teacherId);
        return ResponseEntity.ok(ApiResponse.success(classes));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ClassEntity>> getById(@PathVariable Long id) {
        Optional<ClassEntity> classEntity = classRepository.findById(id);
        if (classEntity.isPresent()) {
            return ResponseEntity.ok(ApiResponse.success(classEntity.get()));
        }
        return ResponseEntity.ok(ApiResponse.error(404, "班级不存在"));
    }

    @GetMapping("/{id}/students")
    public ResponseEntity<ApiResponse<List<User>>> getClassStudents(@PathVariable Long id) {
        Optional<ClassEntity> classEntity = classRepository.findById(id);
        if (classEntity.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(404, "班级不存在"));
        }
        
        List<User> students = userRepository.findByClassId(id);
        return ResponseEntity.ok(ApiResponse.success(students));
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<ClassEntity>> create(@RequestBody Map<String, Object> request) {
        String name = (String) request.get("name");
        Long teacherId = request.containsKey("teacherId") ? ((Number) request.get("teacherId")).longValue() : null;

        if (name == null || name.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "班级名称不能为空"));
        }
        if (teacherId == null) {
            return ResponseEntity.ok(ApiResponse.error(400, "教师ID不能为空"));
        }

        ClassEntity classEntity = new ClassEntity();
        classEntity.setName(name);
        classEntity.setTeacherId(teacherId);
        classEntity.setInviteCode(generateInviteCode());

        ClassEntity saved = classRepository.save(classEntity);
        return ResponseEntity.ok(ApiResponse.success("创建成功", saved));
    }
    
    private String generateInviteCode() {
        String characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 8; i++) {
            int index = (int) (Math.random() * characters.length());
            sb.append(characters.charAt(index));
        }
        return sb.toString();
    }

    @PostMapping("/join")
    public ResponseEntity<ApiResponse<User>> joinClass(@RequestBody Map<String, Object> request) {
        String inviteCode = (String) request.get("inviteCode");
        Long userId = request.containsKey("userId") ? ((Number) request.get("userId")).longValue() : null;

        if (inviteCode == null || inviteCode.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "邀请码不能为空"));
        }
        if (userId == null) {
            return ResponseEntity.ok(ApiResponse.error(400, "用户ID不能为空"));
        }

        Optional<ClassEntity> classOpt = classRepository.findByInviteCode(inviteCode);
        if (classOpt.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(404, "邀请码无效"));
        }

        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(404, "用户不存在"));
        }

        User user = userOpt.get();
        ClassEntity classEntity = classOpt.get();

        if ("STUDENT".equals(user.getRole())) {
            // 学生只能加入一个班级
            user.setClassId(classEntity.getId());
        } else if ("TEACHER".equals(user.getRole()) || "ADMIN".equals(user.getRole())) {
            // 教师或管理员可以管理这个班级
            classEntity.setTeacherId(user.getId());
            classRepository.save(classEntity);
        } else {
            return ResponseEntity.ok(ApiResponse.error(400, "只有学生、教师或管理员可以加入班级"));
        }

        User updated = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("加入成功", updated));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ClassEntity>> update(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        Optional<ClassEntity> classOpt = classRepository.findById(id);
        if (classOpt.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(404, "班级不存在"));
        }

        ClassEntity classEntity = classOpt.get();
        if (request.containsKey("name")) {
            classEntity.setName((String) request.get("name"));
        }
        if (request.containsKey("teacherId")) {
            Long teacherId = request.containsKey("teacherId") ? ((Number) request.get("teacherId")).longValue() : null;
            if (teacherId != null) {
                Optional<User> teacherOpt = userRepository.findById(teacherId);
                if (teacherOpt.isEmpty()) {
                    return ResponseEntity.ok(ApiResponse.error(404, "教师不存在"));
                }
                User teacher = teacherOpt.get();
                if (!"TEACHER".equals(teacher.getRole()) && !"ADMIN".equals(teacher.getRole())) {
                    return ResponseEntity.ok(ApiResponse.error(400, "只有教师或管理员可以加入班级"));
                }
                classEntity.setTeacherId(teacherId);
            }
        }

        ClassEntity updated = classRepository.save(classEntity);
        return ResponseEntity.ok(ApiResponse.success("更新成功", updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        if (classRepository.existsById(id)) {
            classRepository.deleteById(id);
            return ResponseEntity.ok(ApiResponse.success(null));
        }
        return ResponseEntity.ok(ApiResponse.error(404, "班级不存在"));
    }
}
