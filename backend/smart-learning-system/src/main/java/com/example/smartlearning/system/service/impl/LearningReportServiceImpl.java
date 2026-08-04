package com.example.smartlearning.system.service.impl;

import com.example.smartlearning.system.config.AiConfig;
import com.example.smartlearning.common.dto.request.AiRequest;
import com.example.smartlearning.common.dto.response.AiResponse;
import com.example.smartlearning.common.entity.*;
import com.example.smartlearning.system.repository.*;
import com.example.smartlearning.system.service.AiService;
import com.example.smartlearning.system.service.LearningReportService;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class LearningReportServiceImpl implements LearningReportService {

    private final LearningReportRepository reportRepository;
    private final AnswerRecordRepository answerRecordRepository;
    private final QuestionRepository questionRepository;
    private final KnowledgePointRepository knowledgePointRepository;
    private final UserRepository userRepository;
    private final AiConfig aiConfig;
    private final RestTemplate restTemplate;
    private final ClassRepository classRepository;
    private final CourseRepository courseRepository;
    private final javax.persistence.EntityManager entityManager;
    private final AiService aiService;

    public LearningReportServiceImpl(LearningReportRepository reportRepository,
                                     AnswerRecordRepository answerRecordRepository,
                                     QuestionRepository questionRepository,
                                     KnowledgePointRepository knowledgePointRepository,
                                     UserRepository userRepository,
                                     AiConfig aiConfig,
                                     ClassRepository classRepository,
                                     CourseRepository courseRepository,
                                     javax.persistence.EntityManager entityManager,
                                     AiService aiService) {
        this.reportRepository = reportRepository;
        this.answerRecordRepository = answerRecordRepository;
        this.questionRepository = questionRepository;
        this.knowledgePointRepository = knowledgePointRepository;
        this.userRepository = userRepository;
        this.aiConfig = aiConfig;
        this.restTemplate = new RestTemplate();
        this.classRepository = classRepository;
        this.courseRepository = courseRepository;
        this.entityManager = entityManager;
        this.aiService = aiService;
    }

    @Override
    public Map<String, Object> analyzeStudentPerformance(Long studentId, Long courseId) {
        List<AnswerRecord> records = answerRecordRepository.findByStudentId(studentId);
        
        Map<String, Object> analysis = new HashMap<>();
        
        if (records.isEmpty()) {
            analysis.put("message", "暂无答题记录");
            analysis.put("hasData", false);
            return analysis;
        }

        Set<Long> questionIds = records.stream()
                .map(AnswerRecord::getQuestionId)
                .collect(Collectors.toSet());
        
        Map<Long, Question> questionMap = questionRepository.findAllById(questionIds).stream()
                .collect(Collectors.toMap(Question::getId, q -> q));

        if (courseId != null) {
            records = records.stream()
                    .filter(r -> {
                        Question q = questionMap.get(r.getQuestionId());
                        return q != null && courseId.equals(q.getCourseId());
                    })
                    .collect(Collectors.toList());
        }

        if (records.isEmpty()) {
            analysis.put("message", "该学科暂无答题记录");
            analysis.put("hasData", false);
            return analysis;
        }

        int totalQuestions = records.size();
        int correctCount = (int) records.stream().filter(AnswerRecord::getCorrect).count();
        double accuracy = totalQuestions > 0 ? (correctCount * 100.0 / totalQuestions) : 0;

        Map<Long, List<AnswerRecord>> recordsByKnowledgePoint = records.stream()
                .collect(Collectors.groupingBy(r -> {
                    Question q = questionMap.get(r.getQuestionId());
                    return q != null ? q.getKnowledgePointId() : -1L;
                }));

        Set<Long> kpIds = recordsByKnowledgePoint.keySet().stream()
                .filter(id -> id != -1)
                .collect(Collectors.toSet());
        
        Map<Long, KnowledgePoint> kpMap = knowledgePointRepository.findAllById(kpIds).stream()
                .collect(Collectors.toMap(KnowledgePoint::getId, kp -> kp));

        List<Map<String, Object>> knowledgePointAnalysis = new ArrayList<>();
        List<Long> weakPoints = new ArrayList<>();

        for (Map.Entry<Long, List<AnswerRecord>> entry : recordsByKnowledgePoint.entrySet()) {
            Long kpId = entry.getKey();
            if (kpId == -1) continue;
            
            List<AnswerRecord> kpRecords = entry.getValue();
            int kpTotal = kpRecords.size();
            int kpCorrect = (int) kpRecords.stream().filter(AnswerRecord::getCorrect).count();
            double kpAccuracy = kpTotal > 0 ? (kpCorrect * 100.0 / kpTotal) : 0;

            KnowledgePoint kp = kpMap.get(kpId);
            
            Map<String, Object> kpAnalysis = new HashMap<>();
            kpAnalysis.put("knowledgePointId", kpId);
            kpAnalysis.put("knowledgePointName", kp != null ? kp.getName() : "未知知识点");
            kpAnalysis.put("totalQuestions", kpTotal);
            kpAnalysis.put("correctCount", kpCorrect);
            kpAnalysis.put("accuracy", Math.round(kpAccuracy * 100.0) / 100.0);
            kpAnalysis.put("masteryLevel", getMasteryLevel(kpAccuracy));
            knowledgePointAnalysis.add(kpAnalysis);

            if (kpAccuracy < 70) {
                weakPoints.add(kpId);
            }
        }

        Collections.sort(knowledgePointAnalysis, (a, b) -> 
                Double.compare((Double) b.get("accuracy"), (Double) a.get("accuracy")));

        analysis.put("hasData", true);
        analysis.put("totalQuestions", totalQuestions);
        analysis.put("correctCount", correctCount);
        analysis.put("accuracy", Math.round(accuracy * 100.0) / 100.0);
        analysis.put("knowledgePointAnalysis", knowledgePointAnalysis);
        analysis.put("weakPoints", weakPoints);

        return analysis;
    }

    private String getMasteryLevel(double accuracy) {
        if (accuracy >= 90) return "优秀";
        if (accuracy >= 80) return "良好";
        if (accuracy >= 70) return "中等";
        if (accuracy >= 60) return "及格";
        return "薄弱";
    }

    private String generateAISuggestion(Long studentId, List<AnswerRecord> records, 
                                        List<Long> weakPoints, 
                                        List<Map<String, Object>> knowledgePointAnalysis) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("作为教育专家，请分析学生ID ").append(studentId).append(" 的学习情况：\n\n");
        
        int totalQuestions = records.size();
        int correctCount = (int) records.stream().filter(AnswerRecord::getCorrect).count();
        double accuracy = totalQuestions > 0 ? (correctCount * 100.0 / totalQuestions) : 0;
        
        prompt.append("基本数据：\n");
        prompt.append("- 总答题数：").append(totalQuestions).append("\n");
        prompt.append("- 正确数：").append(correctCount).append("\n");
        prompt.append("- 正确率：").append(String.format("%.2f", accuracy)).append("%\n\n");

        prompt.append("知识点掌握情况：\n");
        for (Map<String, Object> kp : knowledgePointAnalysis) {
            prompt.append("- ").append(kp.get("knowledgePointName")).append(": ")
                  .append(kp.get("accuracy")).append("% (")
                  .append(kp.get("masteryLevel")).append(")\n");
        }

        prompt.append("\n薄弱知识点ID列表：").append(weakPoints).append("\n\n");
        
        prompt.append("请提供详细的学习分析报告，包括：\n");
        prompt.append("1. 整体学习情况评价\n");
        prompt.append("2. 薄弱知识点分析\n");
        prompt.append("3. 针对性学习建议\n");
        prompt.append("4. 学习计划建议\n");

        AiRequest request = new AiRequest();
        request.setModel(aiConfig.getModel());
        request.setMessages(Arrays.asList(
            new AiRequest.Message("system", "你是一位专业的教育分析师，擅长分析学生学习数据并提供个性化学习建议。输出格式要友好，使用中文。"),
            new AiRequest.Message("user", prompt.toString())
        ));

        try {
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.setContentType(org.springframework.http.MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + aiConfig.getApiKey());
            
            org.springframework.http.HttpEntity<AiRequest> entity = new org.springframework.http.HttpEntity<>(request, headers);
            AiResponse response = restTemplate.postForObject(aiConfig.getApiUrl(), entity, AiResponse.class);
            
            if (response != null && response.getChoices() != null && !response.getChoices().isEmpty()) {
                String content = response.getChoices().get(0).getMessage().getContent();
                return aiService.cleanResponse(content);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        return generateFallbackSuggestion(accuracy, knowledgePointAnalysis, weakPoints);
    }

    private String generateFallbackSuggestion(double accuracy, 
                                             List<Map<String, Object>> knowledgePointAnalysis,
                                             List<Long> weakPoints) {
        StringBuilder sb = new StringBuilder();
        
        sb.append("【学习分析报告】\n\n");
        sb.append("一、整体评价\n");
        sb.append(String.format("你的整体正确率为 %.2f%%。", accuracy));
        if (accuracy >= 80) {
            sb.append("表现优秀，继续保持！\n");
        } else if (accuracy >= 60) {
            sb.append("表现中等，还有提升空间。\n");
        } else {
            sb.append("需要加强学习，建议多加练习。\n");
        }

        sb.append("\n二、知识点掌握详情\n");
        for (Map<String, Object> kp : knowledgePointAnalysis) {
            String status = (String) kp.get("masteryLevel");
            sb.append(String.format("- %s：%.2f%% (%s)\n", 
                kp.get("knowledgePointName"), kp.get("accuracy"), status));
        }

        sb.append("\n三、薄弱知识点\n");
        if (weakPoints.isEmpty()) {
            sb.append("暂无明显薄弱知识点，继续保持！\n");
        } else {
            sb.append("以下知识点需要重点关注：\n");
            for (Map<String, Object> kp : knowledgePointAnalysis) {
                double kpAccuracy = (Double) kp.get("accuracy");
                if (kpAccuracy < 70) {
                    sb.append(String.format("  • %s (正确率：%.2f%%)\n", 
                        kp.get("knowledgePointName"), kpAccuracy));
                }
            }
        }

        sb.append("\n四、学习建议\n");
        sb.append("1. 针对薄弱知识点，建议：\n");
        sb.append("   - 重新复习相关概念\n");
        sb.append("   - 多做练习题巩固\n");
        sb.append("   - 查看知识点解析\n");
        sb.append("2. 建议每天学习30-45分钟\n");
        sb.append("3. 定期回顾错题，总结经验\n");
        sb.append("4. 保持学习的连续性和规律性\n");

        return sb.toString();
    }

    @Override
    public LearningReport generateReport(Long studentId, Long courseId) {
        Map<String, Object> analysis = analyzeStudentPerformance(studentId, courseId);

        if (Boolean.FALSE.equals(analysis.get("hasData"))) {
            throw new RuntimeException("您还没参加任何测验，无法生成报告");
        }

        List<AnswerRecord> records = answerRecordRepository.findByStudentId(studentId);
        if (courseId != null) {
            Set<Long> questionIds = records.stream().map(AnswerRecord::getQuestionId).collect(Collectors.toSet());
            Map<Long, Question> questionMap = questionRepository.findAllById(questionIds).stream()
                    .collect(Collectors.toMap(Question::getId, q -> q));
            records = records.stream()
                    .filter(r -> {
                        Question q = questionMap.get(r.getQuestionId());
                        return q != null && courseId.equals(q.getCourseId());
                    })
                    .collect(Collectors.toList());
        }

        @SuppressWarnings("unchecked")
        List<Long> weakPoints = (List<Long>) analysis.get("weakPoints");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> knowledgePointAnalysis = (List<Map<String, Object>>) analysis.get("knowledgePointAnalysis");
        
        String aiSuggestion = generateAISuggestion(studentId, records, weakPoints, knowledgePointAnalysis);

        User student = userRepository.findById(studentId).orElse(null);

        LearningReport report = new LearningReport();
        report.setStudentId(studentId);
        report.setCourseId(courseId);
        report.setWeakPoints(analysis.get("weakPoints").toString());
        report.setAnalysis(aiSuggestion);
        report.setSuggestions(generateActionableSuggestions(analysis));
        
        if (courseId != null) {
            Course course = courseRepository.findById(courseId).orElse(null);
            if (course != null) {
                report.setSubjectName(course.getName());
            }
        }

        return reportRepository.save(report);
    }
    
    @Override
    public LearningReport generateReportBySubject(Long studentId, String subjectName) {
        Map<String, Object> analysis = analyzeStudentPerformanceBySubject(studentId, subjectName);

        if (Boolean.FALSE.equals(analysis.get("hasData"))) {
            throw new RuntimeException("您还没参加" + subjectName + "学科的任何测验，无法生成报告");
        }

        LearningReport report = new LearningReport();
        report.setStudentId(studentId);
        report.setSubjectName(subjectName);
        report.setWeakPoints(analysis.get("weakPoints").toString());
        report.setAnalysis(analysis.get("aiSuggestion").toString());
        report.setSuggestions(generateActionableSuggestions(analysis));

        return reportRepository.save(report);
    }
    
    @Override
    public LearningReport generateReportByExam(Long studentId, Long examId) {
        List<AnswerRecord> records = answerRecordRepository.findByStudentId(studentId).stream()
                .filter(r -> examId.equals(r.getExamId()))
                .collect(Collectors.toList());
        
        if (records.isEmpty()) {
            throw new RuntimeException("该学生没有该测验的答题记录");
        }
        
        Exam exam = entityManager.find(Exam.class, examId);
        if (exam == null) {
            throw new RuntimeException("测验不存在");
        }
        
        int totalQuestions = records.size();
        int correctCount = (int) records.stream().filter(AnswerRecord::getCorrect).count();
        double accuracy = totalQuestions > 0 ? (correctCount * 100.0 / totalQuestions) : 0;
        
        Map<Long, List<AnswerRecord>> recordsByKnowledgePoint = records.stream()
                .collect(Collectors.groupingBy(r -> {
                    Question q = questionRepository.findById(r.getQuestionId()).orElse(null);
                    return q != null ? q.getKnowledgePointId() : null;
                }));
        
        List<Map<String, Object>> knowledgePointAnalysis = new ArrayList<>();
        List<Long> weakPoints = new ArrayList<>();
        
        for (Map.Entry<Long, List<AnswerRecord>> entry : recordsByKnowledgePoint.entrySet()) {
            Long kpId = entry.getKey();
            List<AnswerRecord> kpRecords = entry.getValue();
            
            if (kpId == null) continue;
            
            KnowledgePoint kp = knowledgePointRepository.findById(kpId).orElse(null);
            int kpTotal = kpRecords.size();
            int kpCorrect = (int) kpRecords.stream().filter(AnswerRecord::getCorrect).count();
            double kpAccuracy = kpTotal > 0 ? (kpCorrect * 100.0 / kpTotal) : 0;
            
            Map<String, Object> kpAnalysis = new HashMap<>();
            kpAnalysis.put("knowledgePointId", kpId);
            kpAnalysis.put("knowledgePointName", kp != null ? kp.getName() : "未知知识点");
            kpAnalysis.put("totalQuestions", kpTotal);
            kpAnalysis.put("correctCount", kpCorrect);
            kpAnalysis.put("accuracy", Math.round(kpAccuracy * 100.0) / 100.0);
            kpAnalysis.put("masteryLevel", getMasteryLevel(kpAccuracy));
            knowledgePointAnalysis.add(kpAnalysis);
            
            if (kpAccuracy < 70) {
                weakPoints.add(kpId);
            }
        }
        
        Collections.sort(knowledgePointAnalysis, (a, b) -> 
                Double.compare((Double) b.get("accuracy"), (Double) a.get("accuracy")));
        
        Map<String, Object> analysis = new HashMap<>();
        analysis.put("hasData", true);
        analysis.put("totalQuestions", totalQuestions);
        analysis.put("correctCount", correctCount);
        analysis.put("accuracy", Math.round(accuracy * 100.0) / 100.0);
        analysis.put("knowledgePointAnalysis", knowledgePointAnalysis);
        analysis.put("weakPoints", weakPoints);
        
        String aiSuggestion = generateAISuggestion(studentId, records, weakPoints, knowledgePointAnalysis);
        analysis.put("aiSuggestion", aiSuggestion);
        
        LearningReport report = new LearningReport();
        report.setStudentId(studentId);
        report.setExamId(examId);
        report.setSubjectName(exam.getSubjectName());
        report.setWeakPoints(weakPoints.toString());
        report.setAnalysis(aiSuggestion);
        report.setSuggestions(generateActionableSuggestions(analysis));
        
        return reportRepository.save(report);
    }

    private String generateActionableSuggestions(Map<String, Object> analysis) {
        StringBuilder sb = new StringBuilder();
        List<Map<String, Object>> kpAnalysis = (List<Map<String, Object>>) analysis.get("knowledgePointAnalysis");
        
        sb.append("【学习建议】\n\n");
        
        for (Map<String, Object> kp : kpAnalysis) {
            double accuracy = (Double) kp.get("accuracy");
            String name = (String) kp.get("knowledgePointName");
            
            if (accuracy < 60) {
                sb.append(String.format("⚠️ %s（掌握度：%.2f%%）\n", name, accuracy));
                sb.append("   - 建议：重点复习基础概念，完成至少10道相关练习题\n");
                sb.append("   - 推荐：观看相关教学视频，理解核心原理\n\n");
            } else if (accuracy < 80) {
                sb.append(String.format("⚡ %s（掌握度：%.2f%%）\n", name, accuracy));
                sb.append("   - 建议：适当增加练习量，巩固知识点\n");
                sb.append("   - 推荐：尝试中等难度题目\n\n");
            }
        }
        
        sb.append("📚 通用建议：\n");
        sb.append("1. 每天坚持学习，保持学习连续性\n");
        sb.append("2. 建立错题本，定期回顾\n");
        sb.append("3. 遇到问题及时提问\n");
        sb.append("4. 每周进行一次自我测验\n");
        
        return sb.toString();
    }

    @Override
    public List<LearningReport> getStudentReports(Long studentId) {
        return reportRepository.findByStudentId(studentId);
    }
    
    @Override
    public List<LearningReport> getStudentReportsBySubject(Long studentId, String subjectName) {
        return reportRepository.findByStudentIdAndSubjectName(studentId, subjectName);
    }
    
    @Override
    public Map<String, Object> analyzeStudentPerformanceBySubject(Long studentId, String subjectName) {
        List<AnswerRecord> records = answerRecordRepository.findByStudentId(studentId);
        
        records = records.stream()
                .filter(r -> {
                    Question q = questionRepository.findById(r.getQuestionId()).orElse(null);
                    if (q == null) return false;
                    
                    Exam exam = entityManager.find(Exam.class, r.getExamId());
                    if (exam != null && subjectName.equals(exam.getSubjectName())) {
                        return true;
                    }
                    
                    Course course = courseRepository.findById(q.getCourseId()).orElse(null);
                    return course != null && subjectName.equals(course.getName());
                })
                .collect(Collectors.toList());

        Map<String, Object> analysis = new HashMap<>();
        
        if (records.isEmpty()) {
            analysis.put("message", "暂无该学科的答题记录");
            analysis.put("hasData", false);
            return analysis;
        }

        int totalQuestions = records.size();
        int correctCount = (int) records.stream().filter(AnswerRecord::getCorrect).count();
        double accuracy = totalQuestions > 0 ? (correctCount * 100.0 / totalQuestions) : 0;

        Map<Long, List<AnswerRecord>> recordsByKnowledgePoint = records.stream()
                .collect(Collectors.groupingBy(r -> {
                    Question q = questionRepository.findById(r.getQuestionId()).orElse(null);
                    return q != null ? q.getKnowledgePointId() : -1L;
                }));

        List<Map<String, Object>> knowledgePointAnalysis = new ArrayList<>();
        List<Long> weakPoints = new ArrayList<>();

        for (Map.Entry<Long, List<AnswerRecord>> entry : recordsByKnowledgePoint.entrySet()) {
            Long kpId = entry.getKey();
            if (kpId == -1) continue;
            
            List<AnswerRecord> kpRecords = entry.getValue();
            int kpTotal = kpRecords.size();
            int kpCorrect = (int) kpRecords.stream().filter(AnswerRecord::getCorrect).count();
            double kpAccuracy = kpTotal > 0 ? (kpCorrect * 100.0 / kpTotal) : 0;

            KnowledgePoint kp = knowledgePointRepository.findById(kpId).orElse(null);
            
            Map<String, Object> kpAnalysis = new HashMap<>();
            kpAnalysis.put("knowledgePointId", kpId);
            kpAnalysis.put("knowledgePointName", kp != null ? kp.getName() : "未知知识点");
            kpAnalysis.put("totalQuestions", kpTotal);
            kpAnalysis.put("correctCount", kpCorrect);
            kpAnalysis.put("accuracy", Math.round(kpAccuracy * 100.0) / 100.0);
            kpAnalysis.put("masteryLevel", getMasteryLevel(kpAccuracy));
            knowledgePointAnalysis.add(kpAnalysis);

            if (kpAccuracy < 70) {
                weakPoints.add(kpId);
            }
        }

        Collections.sort(knowledgePointAnalysis, (a, b) -> 
                Double.compare((Double) b.get("accuracy"), (Double) a.get("accuracy")));

        String aiSuggestion = generateAISuggestion(studentId, records, weakPoints, knowledgePointAnalysis);

        analysis.put("hasData", true);
        analysis.put("totalQuestions", totalQuestions);
        analysis.put("correctCount", correctCount);
        analysis.put("accuracy", Math.round(accuracy * 100.0) / 100.0);
        analysis.put("knowledgePointAnalysis", knowledgePointAnalysis);
        analysis.put("weakPoints", weakPoints);
        analysis.put("aiSuggestion", aiSuggestion);
        analysis.put("subjectName", subjectName);

        return analysis;
    }

    @Override
    public LearningReport getReportById(Long reportId) {
        return reportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("报告不存在"));
    }

    @Override
    public byte[] exportReportToWord(Long reportId) {
        LearningReport report = getReportById(reportId);
        User student = userRepository.findById(report.getStudentId()).orElse(null);
        
        StringBuilder content = new StringBuilder();
        content.append("========================================\n");
        content.append("         智能学习诊断报告\n");
        content.append("========================================\n\n");
        content.append(String.format("学生：%s\n", student != null ? student.getName() : "未知"));
        content.append(String.format("生成日期：%s\n\n", java.time.LocalDateTime.now()));
        
        if (report.getAnalysis() != null && !report.getAnalysis().isEmpty()) {
            content.append("一、AI分析报告\n");
            content.append("----------------------------------------\n");
            content.append(report.getAnalysis());
            content.append("\n\n");
        }

        if (report.getSuggestions() != null && !report.getSuggestions().isEmpty()) {
            content.append("二、学习建议\n");
            content.append("----------------------------------------\n");
            content.append(report.getSuggestions());
            content.append("\n");
        }

        content.append("========================================\n");
        
        return content.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }

    @Override
    public Map<String, Object> getRealTimeAnalysis(Long studentId) {
        List<AnswerRecord> recentRecords = answerRecordRepository.findByStudentId(studentId);
        
        Map<String, Object> result = new HashMap<>();
        
        if (recentRecords.isEmpty()) {
            result.put("status", "no_data");
            result.put("message", "暂无答题记录");
            return result;
        }

        int totalQuestions = recentRecords.size();
        int correctCount = (int) recentRecords.stream().filter(AnswerRecord::getCorrect).count();
        double accuracy = totalQuestions > 0 ? (correctCount * 100.0 / totalQuestions) : 0;

        Map<Long, Long> questionCountByKnowledgePoint = recentRecords.stream()
                .collect(Collectors.groupingBy(
                        r -> {
                            Question q = questionRepository.findById(r.getQuestionId()).orElse(null);
                            return q != null ? q.getKnowledgePointId() : -1L;
                        },
                        Collectors.counting()
                ));

        Map<Long, Long> correctCountByKnowledgePoint = recentRecords.stream()
                .filter(AnswerRecord::getCorrect)
                .collect(Collectors.groupingBy(
                        r -> {
                            Question q = questionRepository.findById(r.getQuestionId()).orElse(null);
                            return q != null ? q.getKnowledgePointId() : -1L;
                        },
                        Collectors.counting()
                ));

        List<Map<String, Object>> kpStats = new ArrayList<>();
        for (Map.Entry<Long, Long> entry : questionCountByKnowledgePoint.entrySet()) {
            Long kpId = entry.getKey();
            if (kpId == -1) continue;
            
            KnowledgePoint kp = knowledgePointRepository.findById(kpId).orElse(null);
            long total = entry.getValue();
            long correct = correctCountByKnowledgePoint.getOrDefault(kpId, 0L);
            double kpAccuracy = total > 0 ? (correct * 100.0 / total) : 0;

            Map<String, Object> stat = new HashMap<>();
            stat.put("knowledgePointId", kpId);
            stat.put("knowledgePointName", kp != null ? kp.getName() : "未知");
            stat.put("totalAnswered", total);
            stat.put("correctCount", correct);
            stat.put("accuracy", Math.round(kpAccuracy * 100.0) / 100.0);
            stat.put("level", getMasteryLevel(kpAccuracy));
            kpStats.add(stat);
        }

        Collections.sort(kpStats, (a, b) -> Double.compare((Double) b.get("accuracy"), (Double) a.get("accuracy")));

        result.put("status", "success");
        result.put("totalQuestions", totalQuestions);
        result.put("correctCount", correctCount);
        result.put("accuracy", Math.round(accuracy * 100.0) / 100.0);
        result.put("knowledgePoints", kpStats);
        result.put("lastActivity", recentRecords.stream()
                .map(AnswerRecord::getCreatedAt)
                .max(java.time.LocalDateTime::compareTo)
                .orElse(null));

        return result;
    }

    @Override
    public Map<String, Object> analyzeClassPerformance(Long classId) {
        Map<String, Object> result = new HashMap<>();
        
        List<User> students = userRepository.findByClassId(classId);
        if (students.isEmpty()) {
            result.put("message", "班级暂无学生");
            result.put("hasData", false);
            return result;
        }

        List<AnswerRecord> allRecords = new ArrayList<>();
        for (User student : students) {
            allRecords.addAll(answerRecordRepository.findByStudentId(student.getId()));
        }

        if (allRecords.isEmpty()) {
            result.put("message", "班级暂无答题记录");
            result.put("hasData", false);
            return result;
        }

        int totalQuestions = allRecords.size();
        int correctCount = (int) allRecords.stream().filter(AnswerRecord::getCorrect).count();
        double averageAccuracy = totalQuestions > 0 ? (correctCount * 100.0 / totalQuestions) : 0;

        Map<Long, List<AnswerRecord>> recordsByKnowledgePoint = allRecords.stream()
                .collect(Collectors.groupingBy(r -> {
                    Question q = questionRepository.findById(r.getQuestionId()).orElse(null);
                    return q != null ? q.getKnowledgePointId() : -1L;
                }));

        double lowestAccuracy = 100.0;
        String weakPoint = "暂无";
        Long weakPointId = -1L;

        for (Map.Entry<Long, List<AnswerRecord>> entry : recordsByKnowledgePoint.entrySet()) {
            Long kpId = entry.getKey();
            if (kpId == -1) continue;
            
            List<AnswerRecord> kpRecords = entry.getValue();
            int kpTotal = kpRecords.size();
            int kpCorrect = (int) kpRecords.stream().filter(AnswerRecord::getCorrect).count();
            double kpAccuracy = kpTotal > 0 ? (kpCorrect * 100.0 / kpTotal) : 0;

            if (kpAccuracy < lowestAccuracy) {
                lowestAccuracy = kpAccuracy;
                KnowledgePoint kp = knowledgePointRepository.findById(kpId).orElse(null);
                weakPoint = kp != null ? kp.getName() : "未知知识点";
                weakPointId = kpId;
            }
        }

        result.put("hasData", true);
        result.put("averageAccuracy", Math.round(averageAccuracy * 100.0) / 100.0);
        result.put("weakPoint", weakPoint);
        result.put("weakPointId", weakPointId);
        result.put("weakPointMasteryRate", Math.round(lowestAccuracy * 100.0) / 100.0);
        result.put("totalStudents", students.size());
        result.put("totalRecords", totalQuestions);

        return result;
    }

    @Override
    public Map<String, Object> getClassScores(Long classId) {
        Map<String, Object> result = new HashMap<>();
        
        List<User> students = userRepository.findByClassId(classId);
        if (students.isEmpty()) {
            result.put("averageScore", 0);
            result.put("passRate", 0);
            result.put("hasData", false);
            return result;
        }

        List<Integer> scores = new ArrayList<>();
        int passCount = 0;

        for (User student : students) {
            List<AnswerRecord> records = answerRecordRepository.findByStudentId(student.getId());
            if (!records.isEmpty()) {
                int total = records.size();
                int correct = (int) records.stream().filter(AnswerRecord::getCorrect).count();
                int score = (int) (correct * 100.0 / total);
                scores.add(score);
                if (score >= 60) passCount++;
            }
        }

        if (scores.isEmpty()) {
            result.put("averageScore", 0);
            result.put("passRate", 0);
            result.put("hasData", false);
            return result;
        }

        int sum = scores.stream().mapToInt(Integer::intValue).sum();
        double averageScore = sum * 1.0 / scores.size();
        double passRate = passCount * 100.0 / students.size();

        result.put("averageScore", Math.round(averageScore));
        result.put("passRate", Math.round(passRate));
        result.put("hasData", true);
        result.put("totalStudents", students.size());
        result.put("studentsWithData", scores.size());

        return result;
    }

    @Override
    public List<Map<String, Object>> getTeacherSuggestions(Long teacherId) {
        List<Map<String, Object>> suggestions = new ArrayList<>();
        
        List<ClassEntity> classes = classRepository.findByTeacherId(teacherId);
        if (classes.isEmpty()) {
            Map<String, Object> suggestion = new HashMap<>();
            suggestion.put("title", "📋 暂无教学建议");
            suggestion.put("content", "请先创建或加入班级，系统将根据班级学生的学习数据生成教学建议。");
            suggestions.add(suggestion);
            return suggestions;
        }

        for (ClassEntity cls : classes) {
            Map<String, Object> analysis = analyzeClassPerformance(cls.getId());
            if ((Boolean) analysis.get("hasData")) {
                double accuracy = (Double) analysis.get("averageAccuracy");
                String weakPoint = (String) analysis.get("weakPoint");
                
                Map<String, Object> suggestion = new HashMap<>();
                suggestion.put("title", "📝 " + cls.getName() + " 教学建议");
                
                StringBuilder content = new StringBuilder();
                content.append("班级平均正确率：").append(String.format("%.1f", accuracy)).append("%\n");
                content.append("主要薄弱点：").append(weakPoint).append("\n\n");
                
                if (accuracy < 70) {
                    content.append("建议：\n");
                    content.append("• 加强基础知识讲解\n");
                    content.append("• 增加课堂练习时间\n");
                    content.append("• 针对薄弱知识点进行专项辅导\n");
                } else if (accuracy < 85) {
                    content.append("建议：\n");
                    content.append("• 继续保持现有教学节奏\n");
                    content.append("• 针对薄弱知识点进行巩固练习\n");
                    content.append("• 鼓励学生自主复习\n");
                } else {
                    content.append("班级整体表现优秀！\n");
                    content.append("建议：\n");
                    content.append("• 可以适当增加挑战性题目\n");
                    content.append("• 组织小组讨论和学习分享\n");
                }
                
                suggestion.put("content", content.toString());
                suggestions.add(suggestion);
            }
        }

        if (suggestions.isEmpty()) {
            Map<String, Object> suggestion = new HashMap<>();
            suggestion.put("title", "📋 暂无教学建议");
            suggestion.put("content", "等待学生完成测验后，系统将自动生成教学建议。");
            suggestions.add(suggestion);
        }

        return suggestions;
    }
}
