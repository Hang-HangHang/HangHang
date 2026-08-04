package com.example.smartlearning.system.service.impl;

import com.example.smartlearning.common.dto.request.AnswerSubmitRequest;
import com.example.smartlearning.common.dto.request.ExamCreateRequest;
import com.example.smartlearning.common.dto.response.AnswerRecordWithKnowledgeDTO;
import com.example.smartlearning.common.entity.AnswerRecord;
import com.example.smartlearning.common.entity.Exam;
import com.example.smartlearning.common.entity.KnowledgePoint;
import com.example.smartlearning.common.entity.Question;
import com.example.smartlearning.common.entity.User;
import com.example.smartlearning.system.repository.AnswerRecordRepository;
import com.example.smartlearning.system.repository.ExamRepository;
import com.example.smartlearning.system.repository.KnowledgePointRepository;
import com.example.smartlearning.system.repository.QuestionRepository;
import com.example.smartlearning.system.repository.UserRepository;
import com.example.smartlearning.system.service.ExamService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class ExamServiceImpl implements ExamService {

    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;
    private final AnswerRecordRepository answerRecordRepository;
    private final KnowledgePointRepository knowledgePointRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;
    private final javax.persistence.EntityManager entityManager;

    public ExamServiceImpl(ExamRepository examRepository,
                          QuestionRepository questionRepository,
                          AnswerRecordRepository answerRecordRepository,
                          KnowledgePointRepository knowledgePointRepository,
                          UserRepository userRepository,
                          ObjectMapper objectMapper,
                          javax.persistence.EntityManager entityManager) {
        this.examRepository = examRepository;
        this.questionRepository = questionRepository;
        this.answerRecordRepository = answerRecordRepository;
        this.knowledgePointRepository = knowledgePointRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
        this.entityManager = entityManager;
    }
    
    @Override
    public Exam createExam(ExamCreateRequest request, Long teacherId) {
        Exam exam = new Exam();
        exam.setCourseId(request.getCourseId());
        exam.setClassId(request.getClassId());
        exam.setTeacherId(teacherId);
        exam.setTitle(request.getTitle());
        exam.setDescription(request.getDescription());
        exam.setDuration(request.getDuration());
        exam.setStartTime(request.getStartTime());
        exam.setEndTime(request.getEndTime());
        exam.setSubjectName(request.getSubjectName());
        
        try {
            exam.setQuestionIds(objectMapper.writeValueAsString(request.getQuestionIds()));
        } catch (JsonProcessingException e) {
            throw new RuntimeException("序列化题目ID失败", e);
        }
        
        return examRepository.save(exam);
    }
    
    @Override
    public Exam getExamById(Long id) {
        Exam exam = entityManager.find(Exam.class, id);
        if (exam != null) {
            return exam;
        }
        throw new RuntimeException("考试不存在");
    }
    
    @Override
    public List<Exam> getAllExams() {
        return entityManager.createQuery("SELECT e FROM Exam e", Exam.class).getResultList();
    }
    
    @Override
    public List<Exam> getExamsByTeacher(Long teacherId) {
        return entityManager.createQuery("SELECT e FROM Exam e WHERE e.teacherId = :teacherId", Exam.class)
                .setParameter("teacherId", teacherId)
                .getResultList();
    }
    
    @Override
    @Transactional
    public Map<String, Object> submitAnswers(AnswerSubmitRequest request, Long studentId) {
        Exam exam = getExamById(request.getExamId());
        List<Question> questions = getExamQuestions(exam.getId());
        
        int totalScore = 0;
        int correctCount = 0;
        int totalQuestions = questions.size();
        List<Map<String, Object>> results = new ArrayList<>();
        
        for (AnswerSubmitRequest.AnswerItem item : request.getAnswers()) {
            Question question = entityManager.find(Question.class, item.getQuestionId());
            if (question == null) {
                throw new RuntimeException("题目不存在");
            }
            
            AnswerRecord record = new AnswerRecord();
            record.setExamId(exam.getId());
            record.setQuestionId(question.getId());
            record.setStudentId(studentId);
            record.setAnswer(item.getAnswer());
            
            boolean isCorrect = question.getAnswer().equalsIgnoreCase(item.getAnswer().trim());
            int score = isCorrect ? (totalQuestions > 0 ? (int) Math.round(100.0 / totalQuestions) : 10) : 0;
            record.setCorrect(isCorrect);
            record.setScore(score);
            
            entityManager.persist(record);
            
            if (isCorrect) {
                correctCount++;
                totalScore += score;
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("questionId", question.getId());
            result.put("questionContent", question.getContent());
            result.put("knowledgePointId", question.getKnowledgePointId());
            result.put("userAnswer", item.getAnswer());
            result.put("correctAnswer", question.getAnswer());
            result.put("isCorrect", isCorrect);
            result.put("score", score);
            results.add(result);
        }
        
        double accuracy = totalQuestions > 0 ? (correctCount * 100.0 / totalQuestions) : 0;
        if (correctCount == totalQuestions && totalQuestions > 0) {
            totalScore = 100;
        }
        
        Map<String, Object> response = new HashMap<>();
        response.put("examId", exam.getId());
        response.put("examTitle", exam.getTitle());
        response.put("totalScore", totalScore);
        response.put("totalQuestions", totalQuestions);
        response.put("correctCount", correctCount);
        response.put("accuracy", Math.round(accuracy * 100.0) / 100.0);
        response.put("results", results);
        
        return response;
    }
    
    @Override
    public List<Question> getExamQuestions(Long examId) {
        Exam exam = getExamById(examId);
        try {
            Long[] questionIdArray = objectMapper.readValue(exam.getQuestionIds(), Long[].class);
            java.util.List<Question> questions = new java.util.ArrayList<>();
            for (Long qId : questionIdArray) {
                Question q = entityManager.find(Question.class, qId);
                if (q != null) {
                    questions.add(q);
                }
            }
            return questions;
        } catch (JsonProcessingException e) {
            throw new RuntimeException("解析题目ID失败", e);
        }
    }
    
    @Override
    public List<AnswerRecordWithKnowledgeDTO> getStudentExamRecords(Long studentId, Long examId) {
        List<AnswerRecord> records = entityManager.createQuery("SELECT ar FROM AnswerRecord ar WHERE ar.studentId = :studentId AND ar.examId = :examId", AnswerRecord.class)
                .setParameter("studentId", studentId)
                .setParameter("examId", examId)
                .getResultList();
        
        List<AnswerRecordWithKnowledgeDTO> result = new ArrayList<>();
        for (AnswerRecord record : records) {
            AnswerRecordWithKnowledgeDTO dto = new AnswerRecordWithKnowledgeDTO();
            dto.setId(record.getId());
            dto.setExamId(record.getExamId());
            dto.setQuestionId(record.getQuestionId());
            dto.setStudentId(record.getStudentId());
            dto.setAnswer(record.getAnswer());
            dto.setCorrect(record.getCorrect());
            dto.setScore(record.getScore());
            dto.setCreatedAt(record.getCreatedAt());
            
            Question question = questionRepository.findById(record.getQuestionId()).orElse(null);
            if (question != null) {
                dto.setCorrectAnswer(question.getAnswer());
                dto.setQuestionContent(question.getContent());
                if (question.getKnowledgePointId() != null) {
                    KnowledgePoint kp = knowledgePointRepository.findById(question.getKnowledgePointId()).orElse(null);
                    if (kp != null) {
                        dto.setKnowledgePointName(kp.getName());
                    }
                }
            }
            
            result.add(dto);
        }
        
        return result;
    }
    
    @Override
    public List<AnswerRecord> getStudentRecords(Long studentId) {
        List<AnswerRecord> records = entityManager.createQuery("SELECT ar FROM AnswerRecord ar WHERE ar.studentId = :studentId", AnswerRecord.class)
                .setParameter("studentId", studentId)
                .getResultList();
        
        Map<Long, Question> questionMap = new HashMap<>();
        Map<Long, KnowledgePoint> kpMap = new HashMap<>();
        
        for (AnswerRecord record : records) {
            Long questionId = record.getQuestionId();
            if (!questionMap.containsKey(questionId)) {
                Question question = questionRepository.findById(questionId).orElse(null);
                questionMap.put(questionId, question);
                if (question != null && question.getKnowledgePointId() != null) {
                    KnowledgePoint kp = knowledgePointRepository.findById(question.getKnowledgePointId()).orElse(null);
                    kpMap.put(question.getKnowledgePointId(), kp);
                }
            }
        }
        
        return records;
    }
    
    public List<AnswerRecordWithKnowledgeDTO> getStudentRecordsWithKnowledge(Long studentId) {
        List<AnswerRecord> records = entityManager.createQuery("SELECT ar FROM AnswerRecord ar WHERE ar.studentId = :studentId", AnswerRecord.class)
                .setParameter("studentId", studentId)
                .getResultList();
        
        Map<Long, Question> questionMap = new HashMap<>();
        Map<Long, KnowledgePoint> kpMap = new HashMap<>();
        
        for (AnswerRecord record : records) {
            Long questionId = record.getQuestionId();
            if (!questionMap.containsKey(questionId)) {
                Question question = questionRepository.findById(questionId).orElse(null);
                questionMap.put(questionId, question);
                if (question != null && question.getKnowledgePointId() != null) {
                    KnowledgePoint kp = knowledgePointRepository.findById(question.getKnowledgePointId()).orElse(null);
                    kpMap.put(question.getKnowledgePointId(), kp);
                }
            }
        }
        
        List<AnswerRecordWithKnowledgeDTO> result = new ArrayList<>();
        for (AnswerRecord record : records) {
            AnswerRecordWithKnowledgeDTO dto = new AnswerRecordWithKnowledgeDTO();
            dto.setId(record.getId());
            dto.setExamId(record.getExamId());
            dto.setQuestionId(record.getQuestionId());
            dto.setStudentId(record.getStudentId());
            dto.setAnswer(record.getAnswer());
            dto.setCorrect(record.getCorrect());
            dto.setScore(record.getScore());
            dto.setCreatedAt(record.getCreatedAt());
            
            Question question = questionMap.get(record.getQuestionId());
            if (question != null && question.getKnowledgePointId() != null) {
                KnowledgePoint kp = kpMap.get(question.getKnowledgePointId());
                dto.setKnowledgePointName(kp != null ? kp.getName() : "未知知识点");
            } else {
                dto.setKnowledgePointName("未关联知识点");
            }
            
            result.add(dto);
        }
        
        return result;
    }
    
    @Override
    public List<Exam> getStudentExams(Long studentId) {
        // 获取学生所在的班级ID
        User student = entityManager.find(User.class, studentId);
        if (student == null || student.getClassId() == null) {
            // 如果学生没有班级，返回已提交的考试记录
            List<AnswerRecord> records = getStudentRecords(studentId);
            Set<Long> examIds = records.stream()
                    .map(AnswerRecord::getExamId)
                    .collect(Collectors.toSet());
            List<Exam> exams = new ArrayList<>();
            for (Long examId : examIds) {
                Exam exam = entityManager.find(Exam.class, examId);
                if (exam != null) {
                    exams.add(exam);
                }
            }
            return exams;
        }
        
        // 获取学生所在班级的所有考试
        Long classId = student.getClassId();
        List<Exam> classExams = entityManager.createQuery(
                "SELECT e FROM Exam e WHERE e.classId = :classId", Exam.class)
                .setParameter("classId", classId)
                .getResultList();
        
        return classExams;
    }
    
    @Override
    public List<Exam> getExamsBySubject(String subjectName) {
        return entityManager.createQuery("SELECT e FROM Exam e WHERE e.subjectName = :subjectName", Exam.class)
                .setParameter("subjectName", subjectName)
                .getResultList();
    }
    
    @Override
    public List<Exam> getExamsByTeacherAndSubject(Long teacherId, String subjectName) {
        return entityManager.createQuery("SELECT e FROM Exam e WHERE e.teacherId = :teacherId AND e.subjectName = :subjectName", Exam.class)
                .setParameter("teacherId", teacherId)
                .setParameter("subjectName", subjectName)
                .getResultList();
    }
    
    @Override
    public Map<String, Object> getStudentExamsBySubject(Long studentId) {
        Map<String, Object> result = new HashMap<>();
        
        List<AnswerRecord> records = getStudentRecords(studentId);
        if (records.isEmpty()) {
            result.put("hasData", false);
            result.put("message", "暂无答题记录");
            return result;
        }
        
        Map<String, List<Map<String, Object>>> examsBySubject = new HashMap<>();
        
        Set<Long> examIds = records.stream()
                .map(AnswerRecord::getExamId)
                .collect(Collectors.toSet());
        
        for (Long examId : examIds) {
            Exam exam = entityManager.find(Exam.class, examId);
            if (exam != null) {
                String subjectName = exam.getSubjectName();
                if (subjectName == null) {
                    subjectName = "未分类";
                }
                
                List<AnswerRecord> examRecords = records.stream()
                        .filter(r -> r.getExamId().equals(examId))
                        .collect(Collectors.toList());
                
                int totalQuestions = examRecords.size();
                int correctCount = (int) examRecords.stream().filter(AnswerRecord::getCorrect).count();
                double accuracy = totalQuestions > 0 ? (correctCount * 100.0 / totalQuestions) : 0;
                
                Map<String, Object> examInfo = new HashMap<>();
                examInfo.put("examId", exam.getId());
                examInfo.put("examTitle", exam.getTitle());
                examInfo.put("subjectName", subjectName);
                examInfo.put("totalQuestions", totalQuestions);
                examInfo.put("correctCount", correctCount);
                examInfo.put("accuracy", Math.round(accuracy * 100.0) / 100.0);
                examInfo.put("completedAt", examRecords.stream()
                        .map(AnswerRecord::getCreatedAt)
                        .max(java.time.LocalDateTime::compareTo)
                        .orElse(null));
                
                examsBySubject.computeIfAbsent(subjectName, k -> new ArrayList<>()).add(examInfo);
            }
        }
        
        Map<String, Map<String, Object>> subjectSummary = new HashMap<>();
        for (Map.Entry<String, List<Map<String, Object>>> entry : examsBySubject.entrySet()) {
            String subject = entry.getKey();
            List<Map<String, Object>> exams = entry.getValue();
            
            int totalQuestions = exams.stream()
                    .mapToInt(e -> (Integer) e.get("totalQuestions"))
                    .sum();
            int totalCorrect = exams.stream()
                    .mapToInt(e -> (Integer) e.get("correctCount"))
                    .sum();
            double avgAccuracy = totalQuestions > 0 ? (totalCorrect * 100.0 / totalQuestions) : 0;
            
            Map<String, Object> summary = new HashMap<>();
            summary.put("totalExams", exams.size());
            summary.put("totalQuestions", totalQuestions);
            summary.put("totalCorrect", totalCorrect);
            summary.put("avgAccuracy", Math.round(avgAccuracy * 100.0) / 100.0);
            summary.put("exams", exams);
            
            subjectSummary.put(subject, summary);
        }
        
        result.put("hasData", true);
        result.put("subjectSummary", subjectSummary);
        result.put("totalExams", examIds.size());
        
        return result;
    }
    
    @Override
    public List<Map<String, Object>> getUngradedExams(Long teacherId) {
        List<Map<String, Object>> result = new ArrayList<>();
        
        List<Exam> exams = getExamsByTeacher(teacherId);
        if (exams.isEmpty()) {
            return result;
        }
        
        for (Exam exam : exams) {
            Long examId = exam.getId();
            Long classId = exam.getClassId();
            
            List<AnswerRecord> records = entityManager.createQuery(
                    "SELECT ar FROM AnswerRecord ar WHERE ar.examId = :examId", AnswerRecord.class)
                    .setParameter("examId", examId)
                    .getResultList();
            
            Set<Long> allCompletedStudentIds = new HashSet<>();
            for (AnswerRecord record : records) {
                allCompletedStudentIds.add(record.getStudentId());
            }
            
            int totalStudents = 0;
            int completedStudents = 0;
            int pendingStudents = 0;
            String className = "未分配班级";
            
            if (classId != null) {
                List<User> classStudents = userRepository.findByClassId(classId);
                totalStudents = classStudents.size();
                
                Set<Long> classStudentIds = classStudents.stream()
                        .map(User::getId)
                        .collect(java.util.stream.Collectors.toSet());
                for (Long studentId : classStudentIds) {
                    if (allCompletedStudentIds.contains(studentId)) {
                        completedStudents++;
                    }
                }
                
                pendingStudents = totalStudents - completedStudents;
                
                Optional<com.example.smartlearning.common.entity.ClassEntity> classOpt = 
                    entityManager.createQuery("SELECT c FROM ClassEntity c WHERE c.id = :classId", 
                        com.example.smartlearning.common.entity.ClassEntity.class)
                        .setParameter("classId", classId)
                        .getResultList()
                        .stream()
                        .findFirst();
                if (classOpt.isPresent()) {
                    className = classOpt.get().getName();
                }
            }
            
            Map<String, Object> examInfo = new HashMap<>();
            examInfo.put("id", exam.getId());
            examInfo.put("title", exam.getTitle());
            examInfo.put("className", className);
            examInfo.put("dueDate", exam.getEndTime());
            examInfo.put("totalStudents", totalStudents);
            examInfo.put("completedStudents", completedStudents);
            examInfo.put("pendingStudents", Math.max(0, pendingStudents));
            result.add(examInfo);
        }
        
        return result;
    }
}
