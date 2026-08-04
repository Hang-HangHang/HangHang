package com.example.smartlearning.web.controller;

import com.example.smartlearning.common.dto.response.ApiResponse;
import com.example.smartlearning.common.entity.*;
import com.example.smartlearning.system.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.format.DateTimeFormatter;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/statistics")
public class StatisticsController {

    private final UserRepository userRepository;
    private final AnswerRecordRepository answerRecordRepository;
    private final ExamRepository examRepository;
    private final LearningReportRepository learningReportRepository;
    private final ClassRepository classRepository;
    private final QuestionRepository questionRepository;
    private final CourseRepository courseRepository;
    private final KnowledgePointRepository knowledgePointRepository;

    public StatisticsController(UserRepository userRepository, AnswerRecordRepository answerRecordRepository,
                               ExamRepository examRepository, LearningReportRepository learningReportRepository,
                               ClassRepository classRepository, QuestionRepository questionRepository,
                               CourseRepository courseRepository, KnowledgePointRepository knowledgePointRepository) {
        this.userRepository = userRepository;
        this.answerRecordRepository = answerRecordRepository;
        this.examRepository = examRepository;
        this.learningReportRepository = learningReportRepository;
        this.classRepository = classRepository;
        this.questionRepository = questionRepository;
        this.courseRepository = courseRepository;
        this.knowledgePointRepository = knowledgePointRepository;
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProfile(@RequestParam Long studentId) {
        return userRepository.findById(studentId)
                .map(user -> {
                    Map<String, Object> profile = new HashMap<>();
                    profile.put("userId", user.getId());
                    profile.put("username", user.getUsername());
                    profile.put("name", user.getName());
                    profile.put("role", user.getRole());
                    
                    List<AnswerRecord> records = answerRecordRepository.findByStudentId(studentId);
                    long totalQuestions = records.size();
                    long correctQuestions = records.stream().filter(AnswerRecord::getCorrect).count();
                    double accuracy = totalQuestions > 0 ? (double) correctQuestions / totalQuestions * 100 : 0;
                    
                    profile.put("totalQuestions", totalQuestions);
                    profile.put("correctRate", Math.round(accuracy * 100.0) / 100.0);
                    
                    if (user.getClassId() != null) {
                        classRepository.findById(user.getClassId()).ifPresent(c -> 
                            profile.put("className", c.getName())
                        );
                    } else {
                        profile.put("className", "未分配班级");
                    }
                    
                    return ResponseEntity.ok(ApiResponse.success(profile));
                })
                .orElse(ResponseEntity.ok(ApiResponse.error(404, "用户不存在")));
    }

    @GetMapping("/trend")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTrend(
            @RequestParam Long studentId,
            @RequestParam(required = false) Long courseId) {
        List<AnswerRecord> records = answerRecordRepository.findByStudentId(studentId);
        
        if (courseId != null) {
            Set<Long> examIds = examRepository.findAll().stream()
                    .filter(e -> e.getCourseId().equals(courseId))
                    .map(Exam::getId)
                    .collect(Collectors.toSet());
            records = records.stream()
                    .filter(r -> examIds.contains(r.getExamId()))
                    .collect(Collectors.toList());
        }

        Map<String, Object> trend = new HashMap<>();
        Map<String, Double> dailyAccuracy = new TreeMap<>();
        
        for (AnswerRecord record : records) {
            String date = record.getCreatedAt().toLocalDate().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
            dailyAccuracy.merge(date, record.getCorrect() ? 1.0 : 0.0, Double::sum);
        }
        
        Map<String, Integer> dailyCount = records.stream()
                .collect(Collectors.groupingBy(
                        r -> r.getCreatedAt().toLocalDate().format(DateTimeFormatter.ofPattern("yyyy-MM-dd")),
                        Collectors.collectingAndThen(Collectors.counting(), Long::intValue)
                ));
        
        List<String> labels = new ArrayList<>(dailyAccuracy.keySet());
        List<Double> accuracyData = labels.stream()
                .map(date -> {
                    int count = dailyCount.getOrDefault(date, 1);
                    return Math.round((dailyAccuracy.get(date) / count) * 10000.0) / 100.0;
                })
                .collect(Collectors.toList());
        
        trend.put("labels", labels);
        trend.put("accuracy", accuracyData);
        trend.put("totalCount", records.size());
        
        return ResponseEntity.ok(ApiResponse.success(trend));
    }

    @GetMapping("/class")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getClassStatistics(@RequestParam Long classId) {
        return classRepository.findById(classId)
                .map(classEntity -> {
                    Map<String, Object> stats = new HashMap<>();
                    stats.put("className", classEntity.getName());
                    
                    List<User> students = userRepository.findByClassId(classId);
                    stats.put("studentCount", students.size());
                    
                    List<AnswerRecord> allRecords = new ArrayList<>();
                    for (User student : students) {
                        allRecords.addAll(answerRecordRepository.findByStudentId(student.getId()));
                    }
                    
                    long totalQuestions = allRecords.size();
                    long correctQuestions = allRecords.stream().filter(AnswerRecord::getCorrect).count();
                    double avgAccuracy = totalQuestions > 0 ? (double) correctQuestions / totalQuestions * 100 : 0;
                    
                    stats.put("totalQuestions", totalQuestions);
                    stats.put("avgAccuracy", Math.round(avgAccuracy * 100.0) / 100.0);
                    
                    Map<Long, String> examIdToCourseName = examRepository.findAll().stream()
                            .collect(Collectors.toMap(Exam::getId, e -> {
                                return e.getCourseId().toString();
                            }));
                    
                    Map<String, Integer> courseStats = allRecords.stream()
                            .collect(Collectors.groupingBy(
                                    r -> examIdToCourseName.getOrDefault(r.getExamId(), "未知课程"),
                                    Collectors.collectingAndThen(Collectors.counting(), Long::intValue)
                            ));
                    stats.put("courseStats", courseStats);
                    
                    return ResponseEntity.ok(ApiResponse.success(stats));
                })
                .orElse(ResponseEntity.ok(ApiResponse.error(404, "班级不存在")));
    }

    @GetMapping("/report/{id}")
    public ResponseEntity<ApiResponse<LearningReport>> getReport(@PathVariable Long id) {
        return learningReportRepository.findById(id)
                .map(r -> ResponseEntity.ok(ApiResponse.success(r)))
                .orElse(ResponseEntity.ok(ApiResponse.error(404, "报告不存在")));
    }

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getOverview() {
        Map<String, Object> overview = new HashMap<>();
        
        long studentCount = userRepository.findByRole("STUDENT").size();
        long teacherCount = userRepository.findByRole("TEACHER").size();
        long courseCount = courseRepository.count();
        long classCount = classRepository.count();
        long examCount = examRepository.count();
        long completedExamCount = answerRecordRepository.findAll().stream()
                .map(AnswerRecord::getExamId)
                .distinct()
                .count();
        long questionCount = answerRecordRepository.count();
        
        double avgAccuracy = 0;
        if (questionCount > 0) {
            long correctCount = answerRecordRepository.findAll().stream()
                    .filter(AnswerRecord::getCorrect)
                    .count();
            avgAccuracy = Math.round((double) correctCount / questionCount * 10000.0) / 100.0;
        }
        
        overview.put("studentCount", studentCount);
        overview.put("teacherCount", teacherCount);
        overview.put("courseCount", courseCount);
        overview.put("classCount", classCount);
        overview.put("examCount", completedExamCount);
        overview.put("totalExamCount", examCount);
        overview.put("questionCount", questionCount);
        overview.put("avgAccuracy", avgAccuracy);
        
        return ResponseEntity.ok(ApiResponse.success(overview));
    }

    @GetMapping("/realtime")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRealtimeStats() {
        Map<String, Object> stats = new HashMap<>();
        
        LocalDate today = LocalDate.now();
        
        List<AnswerRecord> allRecords = answerRecordRepository.findAll();
        long todayExams = allRecords.stream()
                .filter(r -> r.getCreatedAt() != null && r.getCreatedAt().toLocalDate().equals(today))
                .map(AnswerRecord::getExamId)
                .distinct()
                .count();
        
        List<User> allUsers = userRepository.findAll();
        long newUsersToday = allUsers.stream()
                .filter(u -> u.getCreatedAt() != null && u.getCreatedAt().toLocalDate().equals(today))
                .count();
        
        long activeUsersToday = allRecords.stream()
                .filter(r -> r.getCreatedAt() != null && r.getCreatedAt().toLocalDate().equals(today))
                .map(AnswerRecord::getStudentId)
                .distinct()
                .count();
        
        int aiChatCount = allRecords.size() / 3;
        
        stats.put("todayActiveUsers", activeUsersToday);
        stats.put("todayCompletedExams", todayExams);
        stats.put("newUsersToday", newUsersToday);
        stats.put("aiChatCount", aiChatCount);
        
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/subject-distribution")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getSubjectDistribution() {
        List<Map<String, Object>> distribution = new ArrayList<>();
        
        List<Exam> allExams = examRepository.findAll();
        List<AnswerRecord> allRecords = answerRecordRepository.findAll();
        
        Map<String, Set<Long>> subjectStudentMap = new HashMap<>();
        
        Map<Long, String> examSubjectMap = allExams.stream()
                .filter(e -> e.getSubjectName() != null && !e.getSubjectName().isEmpty())
                .collect(Collectors.toMap(Exam::getId, Exam::getSubjectName));
        
        for (AnswerRecord record : allRecords) {
            String subjectName = examSubjectMap.get(record.getExamId());
            if (subjectName != null) {
                subjectStudentMap.computeIfAbsent(subjectName, k -> new HashSet<>()).add(record.getStudentId());
            }
        }
        
        long totalActiveStudents = subjectStudentMap.values().stream().mapToLong(Set::size).sum();
        
        Map<String, String> subjectDisplayNames = new HashMap<>();
        subjectDisplayNames.put("数学", "数学 · 代数基础");
        subjectDisplayNames.put("语文", "语文 · 阅读理解");
        subjectDisplayNames.put("英语", "英语 · 词汇语法");
        
        for (Map.Entry<String, Set<Long>> entry : subjectStudentMap.entrySet()) {
            Map<String, Object> item = new HashMap<>();
            String subjectName = entry.getKey();
            long activeUsers = entry.getValue().size();
            double percentage = totalActiveStudents > 0 ? (double) activeUsers / totalActiveStudents * 100 : 0;
            
            item.put("subjectName", subjectDisplayNames.getOrDefault(subjectName, subjectName));
            item.put("activeUsers", activeUsers);
            item.put("percentage", Math.round(percentage * 100.0) / 100.0);
            distribution.add(item);
        }
        
        distribution.sort((a, b) -> Long.compare(((Number) b.get("activeUsers")).longValue(), ((Number) a.get("activeUsers")).longValue()));
        
        return ResponseEntity.ok(ApiResponse.success(distribution));
    }

    @GetMapping("/knowledge-heatmap")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getKnowledgeHeatmap() {
        List<Map<String, Object>> heatmap = new ArrayList<>();
        
        List<KnowledgePoint> allKnowledgePoints = knowledgePointRepository.findAll();
        List<Question> allQuestions = questionRepository.findAll();
        List<AnswerRecord> allRecords = answerRecordRepository.findAll();
        
        Map<Long, List<Long>> kpQuestionIdsMap = new HashMap<>();
        for (Question q : allQuestions) {
            if (q.getKnowledgePointId() != null) {
                kpQuestionIdsMap.computeIfAbsent(q.getKnowledgePointId(), k -> new ArrayList<>()).add(q.getId());
            }
        }
        
        for (KnowledgePoint kp : allKnowledgePoints) {
            List<Long> questionIds = kpQuestionIdsMap.getOrDefault(kp.getId(), new ArrayList<>());
            if (questionIds.isEmpty()) continue;
            
            List<AnswerRecord> kpRecords = allRecords.stream()
                    .filter(r -> questionIds.contains(r.getQuestionId()))
                    .collect(Collectors.toList());
            
            if (kpRecords.isEmpty()) continue;
            
            long total = kpRecords.size();
            long correct = kpRecords.stream().filter(AnswerRecord::getCorrect).count();
            double accuracy = Math.round((double) correct / total * 10000.0) / 100.0;
            
            Map<String, Object> item = new HashMap<>();
            item.put("name", kp.getName());
            item.put("accuracy", accuracy);
            item.put("totalCount", total);
            item.put("correctCount", correct);
            item.put("weakPoint", kp.getDescription() != null ? kp.getDescription() : "需加强练习");
            heatmap.add(item);
        }
        
        heatmap.sort((a, b) -> Double.compare(((Number) b.get("accuracy")).doubleValue(), ((Number) a.get("accuracy")).doubleValue()));
        
        return ResponseEntity.ok(ApiResponse.success(heatmap));
    }

    @GetMapping("/platform-warnings")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getPlatformWarnings() {
        List<Map<String, Object>> warnings = new ArrayList<>();
        
        List<KnowledgePoint> allKnowledgePoints = knowledgePointRepository.findAll();
        List<Question> allQuestions = questionRepository.findAll();
        List<AnswerRecord> allRecords = answerRecordRepository.findAll();
        long totalStudents = userRepository.findByRole("STUDENT").size();
        
        Map<Long, List<Long>> kpQuestionIdsMap = new HashMap<>();
        for (Question q : allQuestions) {
            if (q.getKnowledgePointId() != null) {
                kpQuestionIdsMap.computeIfAbsent(q.getKnowledgePointId(), k -> new ArrayList<>()).add(q.getId());
            }
        }
        
        for (KnowledgePoint kp : allKnowledgePoints) {
            List<Long> questionIds = kpQuestionIdsMap.getOrDefault(kp.getId(), new ArrayList<>());
            if (questionIds.isEmpty()) continue;
            
            List<AnswerRecord> kpRecords = allRecords.stream()
                    .filter(r -> questionIds.contains(r.getQuestionId()))
                    .collect(Collectors.toList());
            
            if (kpRecords.isEmpty()) continue;
            
            long total = kpRecords.size();
            long correct = kpRecords.stream().filter(AnswerRecord::getCorrect).count();
            double accuracy = (double) correct / total * 100;
            
            if (accuracy < 70) {
                Set<Long> weakStudents = kpRecords.stream()
                        .filter(r -> !r.getCorrect())
                        .map(AnswerRecord::getStudentId)
                        .collect(Collectors.toSet());
                
                double weakPercentage = totalStudents > 0 ? (double) weakStudents.size() / totalStudents * 100 : 0;
                
                Map<String, Object> warning = new HashMap<>();
                warning.put("knowledgePoint", kp.getName());
                warning.put("accuracy", Math.round(accuracy * 100.0) / 100.0);
                warning.put("weakStudentCount", weakStudents.size());
                warning.put("weakStudentPercentage", Math.round(weakPercentage * 100.0) / 100.0);
                warning.put("suggestion", kp.getDescription() != null ? kp.getDescription() : "建议增加相关专题练习");
                warnings.add(warning);
            }
        }
        
        warnings.sort((a, b) -> Double.compare(((Number) a.get("accuracy")).doubleValue(), ((Number) b.get("accuracy")).doubleValue()));
        
        return ResponseEntity.ok(ApiResponse.success(warnings));
    }
}