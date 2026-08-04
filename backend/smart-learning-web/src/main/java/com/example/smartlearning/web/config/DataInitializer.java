package com.example.smartlearning.web.config;

import com.example.smartlearning.common.entity.*;
import com.example.smartlearning.system.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Random;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(
            UserRepository userRepository,
            CourseRepository courseRepository,
            KnowledgePointRepository knowledgePointRepository,
            QuestionRepository questionRepository,
            ExamRepository examRepository,
            ClassRepository classRepository,
            AnswerRecordRepository answerRecordRepository,
            PasswordEncoder passwordEncoder) {
        
        return args -> {
            if (courseRepository.count() == 0) {
                Course mathCourse = new Course();
                mathCourse.setName("数学 - 代数基础");
                mathCourse.setDescription("代数基础知识学习");
                mathCourse.setCreatedAt(LocalDateTime.now());
                mathCourse.setUpdatedAt(LocalDateTime.now());
                courseRepository.save(mathCourse);

                Course chineseCourse = new Course();
                chineseCourse.setName("语文 - 阅读理解");
                chineseCourse.setDescription("阅读理解能力训练");
                chineseCourse.setCreatedAt(LocalDateTime.now());
                chineseCourse.setUpdatedAt(LocalDateTime.now());
                courseRepository.save(chineseCourse);

                Course englishCourse = new Course();
                englishCourse.setName("英语 - 词汇语法");
                englishCourse.setDescription("英语词汇与语法学习");
                englishCourse.setCreatedAt(LocalDateTime.now());
                englishCourse.setUpdatedAt(LocalDateTime.now());
                courseRepository.save(englishCourse);
            }

            if (knowledgePointRepository.count() == 0) {
                Course math = courseRepository.findByName("数学 - 代数基础").orElse(null);
                Course chinese = courseRepository.findByName("语文 - 阅读理解").orElse(null);
                Course english = courseRepository.findByName("英语 - 词汇语法").orElse(null);

                KnowledgePoint kp1 = new KnowledgePoint();
                kp1.setName("函数基础");
                kp1.setDescription("函数的定义、性质和图像");
                kp1.setCourseId(math.getId());
                kp1.setCreatedAt(LocalDateTime.now());
                kp1.setUpdatedAt(LocalDateTime.now());
                knowledgePointRepository.save(kp1);

                KnowledgePoint kp2 = new KnowledgePoint();
                kp2.setName("一元二次方程");
                kp2.setDescription("一元二次方程的解法和应用");
                kp2.setCourseId(math.getId());
                kp2.setCreatedAt(LocalDateTime.now());
                kp2.setUpdatedAt(LocalDateTime.now());
                knowledgePointRepository.save(kp2);

                KnowledgePoint kp3 = new KnowledgePoint();
                kp3.setName("不等式");
                kp3.setDescription("不等式的性质和解法");
                kp3.setCourseId(math.getId());
                kp3.setCreatedAt(LocalDateTime.now());
                kp3.setUpdatedAt(LocalDateTime.now());
                knowledgePointRepository.save(kp3);

                KnowledgePoint kp4 = new KnowledgePoint();
                kp4.setName("阅读理解推断");
                kp4.setDescription("根据文章内容进行推理判断");
                kp4.setCourseId(chinese.getId());
                kp4.setCreatedAt(LocalDateTime.now());
                kp4.setUpdatedAt(LocalDateTime.now());
                knowledgePointRepository.save(kp4);

                KnowledgePoint kp5 = new KnowledgePoint();
                kp5.setName("词汇语法");
                kp5.setDescription("英语词汇和语法知识");
                kp5.setCourseId(english.getId());
                kp5.setCreatedAt(LocalDateTime.now());
                kp5.setUpdatedAt(LocalDateTime.now());
                knowledgePointRepository.save(kp5);

                KnowledgePoint kp6 = new KnowledgePoint();
                kp6.setName("阅读理解主旨");
                kp6.setDescription("理解文章主旨和中心思想");
                kp6.setCourseId(chinese.getId());
                kp6.setCreatedAt(LocalDateTime.now());
                kp6.setUpdatedAt(LocalDateTime.now());
                knowledgePointRepository.save(kp6);
            }

            if (questionRepository.count() == 0) {
                Course math = courseRepository.findByName("数学 - 代数基础").orElse(null);
                Course chinese = courseRepository.findByName("语文 - 阅读理解").orElse(null);
                Course english = courseRepository.findByName("英语 - 词汇语法").orElse(null);

                KnowledgePoint funcKp = knowledgePointRepository.findByName("函数基础").orElse(null);
                KnowledgePoint eqKp = knowledgePointRepository.findByName("一元二次方程").orElse(null);
                KnowledgePoint ineqKp = knowledgePointRepository.findByName("不等式").orElse(null);
                KnowledgePoint readingKp = knowledgePointRepository.findByName("阅读理解推断").orElse(null);
                KnowledgePoint vocabKp = knowledgePointRepository.findByName("词汇语法").orElse(null);

                Question q1 = new Question();
                q1.setContent("函数 f(x) = 2x + 3 的斜率是多少？");
                q1.setOptions("[\"A. 2\", \"B. 3\", \"C. 5\", \"D. -2\"]");
                q1.setAnswer("A");
                q1.setType("SINGLE_CHOICE");
                q1.setDifficulty(1);
                q1.setCourseId(math.getId());
                q1.setKnowledgePointId(funcKp.getId());
                q1.setAnalysis("函数 f(x) = ax + b 中，a 是斜率，b 是截距。所以斜率为 2。");
                q1.setCreatedAt(LocalDateTime.now());
                q1.setUpdatedAt(LocalDateTime.now());
                questionRepository.save(q1);

                Question q2 = new Question();
                q2.setContent("方程 x² - 5x + 6 = 0 的解是？");
                q2.setOptions("[\"A. x=2, x=3\", \"B. x=1, x=6\", \"C. x=-2, x=-3\", \"D. x=2, x=-3\"]");
                q2.setAnswer("A");
                q2.setType("SINGLE_CHOICE");
                q2.setDifficulty(2);
                q2.setCourseId(math.getId());
                q2.setKnowledgePointId(eqKp.getId());
                q2.setAnalysis("使用因式分解：x² - 5x + 6 = (x-2)(x-3) = 0，所以解为 x=2 或 x=3。");
                q2.setCreatedAt(LocalDateTime.now());
                q2.setUpdatedAt(LocalDateTime.now());
                questionRepository.save(q2);

                Question q3 = new Question();
                q3.setContent("解不等式 2x - 4 > 0");
                q3.setOptions("[\"A. x > 2\", \"B. x < 2\", \"C. x > -2\", \"D. x < -2\"]");
                q3.setAnswer("A");
                q3.setType("SINGLE_CHOICE");
                q3.setDifficulty(1);
                q3.setCourseId(math.getId());
                q3.setKnowledgePointId(ineqKp.getId());
                q3.setAnalysis("2x - 4 > 0，移项得 2x > 4，两边除以 2 得 x > 2。");
                q3.setCreatedAt(LocalDateTime.now());
                q3.setUpdatedAt(LocalDateTime.now());
                questionRepository.save(q3);

                Question q4 = new Question();
                q4.setContent("若 f(x) = x²，则 f(3) 的值是？");
                q4.setOptions("[\"A. 6\", \"B. 9\", \"C. 3\", \"D. 12\"]");
                q4.setAnswer("B");
                q4.setType("SINGLE_CHOICE");
                q4.setDifficulty(1);
                q4.setCourseId(math.getId());
                q4.setKnowledgePointId(funcKp.getId());
                q4.setAnalysis("f(3) = 3² = 9。");
                q4.setCreatedAt(LocalDateTime.now());
                q4.setUpdatedAt(LocalDateTime.now());
                questionRepository.save(q4);

                Question q5 = new Question();
                q5.setContent("方程 2x² + 3x - 5 = 0 的判别式是？");
                q5.setOptions("[\"A. 49\", \"B. -31\", \"C. 29\", \"D. 17\"]");
                q5.setAnswer("A");
                q5.setType("SINGLE_CHOICE");
                q5.setDifficulty(2);
                q5.setCourseId(math.getId());
                q5.setKnowledgePointId(eqKp.getId());
                q5.setAnalysis("判别式 Δ = b² - 4ac = 9 - 4×2×(-5) = 9 + 40 = 49。");
                q5.setCreatedAt(LocalDateTime.now());
                q5.setUpdatedAt(LocalDateTime.now());
                questionRepository.save(q5);

                Question q6 = new Question();
                q6.setContent("解不等式 |x - 3| < 2");
                q6.setOptions("[\"A. 1 < x < 5\", \"B. x > 5 或 x < 1\", \"C. -1 < x < 5\", \"D. x > 1 或 x < -5\"]");
                q6.setAnswer("A");
                q6.setType("SINGLE_CHOICE");
                q6.setDifficulty(3);
                q6.setCourseId(math.getId());
                q6.setKnowledgePointId(ineqKp.getId());
                q6.setAnalysis("|x - 3| < 2 等价于 -2 < x - 3 < 2，即 1 < x < 5。");
                q6.setCreatedAt(LocalDateTime.now());
                q6.setUpdatedAt(LocalDateTime.now());
                questionRepository.save(q6);

                Question q7 = new Question();
                q7.setContent("阅读理解：文章主要表达的中心思想是什么？");
                q7.setOptions("[\"A. 作者对自然美景的赞美\", \"B. 作者对城市生活的厌倦\", \"C. 作者对童年回忆的怀念\", \"D. 作者对未来的憧憬\"]");
                q7.setAnswer("C");
                q7.setType("SINGLE_CHOICE");
                q7.setDifficulty(2);
                q7.setCourseId(chinese.getId());
                q7.setKnowledgePointId(readingKp.getId());
                q7.setAnalysis("根据文章内容，作者通过描述童年生活场景，表达了对童年美好回忆的怀念之情。");
                q7.setCreatedAt(LocalDateTime.now());
                q7.setUpdatedAt(LocalDateTime.now());
                questionRepository.save(q7);

                Question q8 = new Question();
                q8.setContent("The book _____ I bought yesterday is very interesting.");
                q8.setOptions("[\"A. who\", \"B. which\", \"C. what\", \"D. whom\"]");
                q8.setAnswer("B");
                q8.setType("SINGLE_CHOICE");
                q8.setDifficulty(2);
                q8.setCourseId(english.getId());
                q8.setKnowledgePointId(vocabKp.getId());
                q8.setAnalysis("which 用于引导定语从句，修饰物（book）。");
                q8.setCreatedAt(LocalDateTime.now());
                q8.setUpdatedAt(LocalDateTime.now());
                questionRepository.save(q8);

                Question q9 = new Question();
                q9.setContent("She _____ to school every day.");
                q9.setOptions("[\"A. go\", \"B. goes\", \"C. going\", \"D. went\"]");
                q9.setAnswer("B");
                q9.setType("SINGLE_CHOICE");
                q9.setDifficulty(1);
                q9.setCourseId(english.getId());
                q9.setKnowledgePointId(vocabKp.getId());
                q9.setAnalysis("主语是第三人称单数 She，一般现在时动词要加 s/es。");
                q9.setCreatedAt(LocalDateTime.now());
                q9.setUpdatedAt(LocalDateTime.now());
                questionRepository.save(q9);

                Question q10 = new Question();
                q10.setContent("阅读理解推断：根据上下文，'it' 指代的是什么？");
                q10.setOptions("[\"A. 前文提到的计划\", \"B. 作者的想法\", \"C. 文中的某个物体\", \"D. 不确定\"]");
                q10.setAnswer("A");
                q10.setType("SINGLE_CHOICE");
                q10.setDifficulty(2);
                q10.setCourseId(chinese.getId());
                q10.setKnowledgePointId(readingKp.getId());
                q10.setAnalysis("根据上下文语境，'it' 指代前文提到的某个计划或方案。");
                q10.setCreatedAt(LocalDateTime.now());
                q10.setUpdatedAt(LocalDateTime.now());
                questionRepository.save(q10);
            }

            if (userRepository.count() == 0) {
                User admin = new User();
                admin.setUsername("admin");
                admin.setName("管理员");
                admin.setPassword(passwordEncoder.encode("123456"));
                admin.setRole("ADMIN");
                admin.setEmail("admin@smartlearning.com");
                admin.setCreatedAt(LocalDateTime.now());
                admin.setUpdatedAt(LocalDateTime.now());
                userRepository.save(admin);

                User teacher1 = new User();
                teacher1.setUsername("teacher_zhang");
                teacher1.setName("张老师");
                teacher1.setPassword(passwordEncoder.encode("123456"));
                teacher1.setRole("TEACHER");
                teacher1.setEmail("zhang@smartlearning.com");
                teacher1.setCreatedAt(LocalDateTime.now());
                teacher1.setUpdatedAt(LocalDateTime.now());
                userRepository.save(teacher1);

                User teacher2 = new User();
                teacher2.setUsername("teacher_li");
                teacher2.setName("李老师");
                teacher2.setPassword(passwordEncoder.encode("123456"));
                teacher2.setRole("TEACHER");
                teacher2.setEmail("li@smartlearning.com");
                teacher2.setCreatedAt(LocalDateTime.now());
                teacher2.setUpdatedAt(LocalDateTime.now());
                userRepository.save(teacher2);

                User student1 = new User();
                student1.setUsername("student_zhou");
                student1.setName("周小明");
                student1.setPassword(passwordEncoder.encode("123456"));
                student1.setRole("STUDENT");
                student1.setEmail("zhou@smartlearning.com");
                student1.setCreatedAt(LocalDateTime.now());
                student1.setUpdatedAt(LocalDateTime.now());
                userRepository.save(student1);

                User student2 = new User();
                student2.setUsername("student_wang");
                student2.setName("王小红");
                student2.setPassword(passwordEncoder.encode("123456"));
                student2.setRole("STUDENT");
                student2.setEmail("wang@smartlearning.com");
                student2.setCreatedAt(LocalDateTime.now());
                student2.setUpdatedAt(LocalDateTime.now());
                userRepository.save(student2);

                User student3 = new User();
                student3.setUsername("student_chen");
                student3.setName("陈小刚");
                student3.setPassword(passwordEncoder.encode("123456"));
                student3.setRole("STUDENT");
                student3.setEmail("chen@smartlearning.com");
                student3.setCreatedAt(LocalDateTime.now());
                student3.setUpdatedAt(LocalDateTime.now());
                userRepository.save(student3);

                User student4 = new User();
                student4.setUsername("student_liu");
                student4.setName("刘小芳");
                student4.setPassword(passwordEncoder.encode("123456"));
                student4.setRole("STUDENT");
                student4.setEmail("liu@smartlearning.com");
                student4.setCreatedAt(LocalDateTime.now());
                student4.setUpdatedAt(LocalDateTime.now());
                userRepository.save(student4);

                User student5 = new User();
                student5.setUsername("student_zhu");
                student5.setName("朱小强");
                student5.setPassword(passwordEncoder.encode("123456"));
                student5.setRole("STUDENT");
                student5.setEmail("zhu@smartlearning.com");
                student5.setCreatedAt(LocalDateTime.now());
                student5.setUpdatedAt(LocalDateTime.now());
                userRepository.save(student5);
            }

            if (classRepository.count() == 0) {
                User teacher1 = userRepository.findByUsername("teacher_zhang").orElse(null);
                User teacher2 = userRepository.findByUsername("teacher_li").orElse(null);

                User studentZhou = userRepository.findByUsername("student_zhou").orElse(null);
                User studentWang = userRepository.findByUsername("student_wang").orElse(null);
                User studentChen = userRepository.findByUsername("student_chen").orElse(null);
                User studentLiu = userRepository.findByUsername("student_liu").orElse(null);
                User studentZhu = userRepository.findByUsername("student_zhu").orElse(null);

                ClassEntity class1 = new ClassEntity();
                class1.setName("高一(1)班");
                class1.setTeacherId(teacher1 != null ? teacher1.getId() : null);
                class1.setInviteCode("G1-01");
                class1.setCreatedAt(LocalDateTime.now());
                class1.setUpdatedAt(LocalDateTime.now());
                classRepository.save(class1);

                ClassEntity class2 = new ClassEntity();
                class2.setName("高一(2)班");
                class2.setTeacherId(teacher1 != null ? teacher1.getId() : null);
                class2.setInviteCode("G1-02");
                class2.setCreatedAt(LocalDateTime.now());
                class2.setUpdatedAt(LocalDateTime.now());
                classRepository.save(class2);

                ClassEntity class3 = new ClassEntity();
                class3.setName("高二(1)班");
                class3.setTeacherId(teacher2 != null ? teacher2.getId() : null);
                class3.setInviteCode("G2-01");
                class3.setCreatedAt(LocalDateTime.now());
                class3.setUpdatedAt(LocalDateTime.now());
                classRepository.save(class3);

                if (studentZhou != null) {
                    studentZhou.setClassId(class1.getId());
                    userRepository.save(studentZhou);
                }
                if (studentWang != null) {
                    studentWang.setClassId(class1.getId());
                    userRepository.save(studentWang);
                }
                if (studentChen != null) {
                    studentChen.setClassId(class2.getId());
                    userRepository.save(studentChen);
                }
                if (studentLiu != null) {
                    studentLiu.setClassId(class2.getId());
                    userRepository.save(studentLiu);
                }
                if (studentZhu != null) {
                    studentZhu.setClassId(class3.getId());
                    userRepository.save(studentZhu);
                }
            }

            if (examRepository.count() == 0) {
                User teacher1 = userRepository.findByUsername("teacher_zhang").orElse(null);
                Course math = courseRepository.findByName("数学 - 代数基础").orElse(null);
                Course chinese = courseRepository.findByName("语文 - 阅读理解").orElse(null);
                Course english = courseRepository.findByName("英语 - 词汇语法").orElse(null);

                ClassEntity class1 = classRepository.findByName("高一(1)班");
                ClassEntity class2 = classRepository.findByName("高一(2)班");

                Exam exam1 = new Exam();
                exam1.setTitle("数学代数基础测验");
                exam1.setDescription("测试函数基础和一元二次方程知识");
                exam1.setTeacherId(teacher1 != null ? teacher1.getId() : null);
                exam1.setCourseId(math != null ? math.getId() : null);
                exam1.setClassId(class1 != null ? class1.getId() : null);
                exam1.setSubjectName("数学");
                exam1.setDuration(30);
                exam1.setQuestionIds("[1,2,4,5]");
                exam1.setCreatedAt(LocalDateTime.now());
                exam1.setUpdatedAt(LocalDateTime.now());
                examRepository.save(exam1);

                Exam exam2 = new Exam();
                exam2.setTitle("语文阅读理解测验");
                exam2.setDescription("测试阅读理解推断能力");
                exam2.setTeacherId(teacher1 != null ? teacher1.getId() : null);
                exam2.setCourseId(chinese != null ? chinese.getId() : null);
                exam2.setClassId(class1 != null ? class1.getId() : null);
                exam2.setSubjectName("语文");
                exam2.setDuration(25);
                exam2.setQuestionIds("[7,10]");
                exam2.setCreatedAt(LocalDateTime.now());
                exam2.setUpdatedAt(LocalDateTime.now());
                examRepository.save(exam2);

                Exam exam3 = new Exam();
                exam3.setTitle("英语语法测验");
                exam3.setDescription("测试英语词汇语法知识");
                exam3.setTeacherId(teacher1 != null ? teacher1.getId() : null);
                exam3.setCourseId(english != null ? english.getId() : null);
                exam3.setClassId(class2 != null ? class2.getId() : null);
                exam3.setSubjectName("英语");
                exam3.setDuration(20);
                exam3.setQuestionIds("[8,9]");
                exam3.setCreatedAt(LocalDateTime.now());
                exam3.setUpdatedAt(LocalDateTime.now());
                examRepository.save(exam3);

                Exam exam4 = new Exam();
                exam4.setTitle("数学综合测验");
                exam4.setDescription("测试函数、方程和不等式综合知识");
                exam4.setTeacherId(teacher1 != null ? teacher1.getId() : null);
                exam4.setCourseId(math != null ? math.getId() : null);
                exam4.setClassId(class2 != null ? class2.getId() : null);
                exam4.setSubjectName("数学");
                exam4.setDuration(45);
                exam4.setQuestionIds("[1,2,3,4,5,6]");
                exam4.setCreatedAt(LocalDateTime.now());
                exam4.setUpdatedAt(LocalDateTime.now());
                examRepository.save(exam4);
            }

            if (answerRecordRepository.count() == 0) {
                Random random = new Random();

                User student1 = userRepository.findByUsername("student_zhou").orElse(null);
                User student2 = userRepository.findByUsername("student_wang").orElse(null);
                User student3 = userRepository.findByUsername("student_chen").orElse(null);
                User student4 = userRepository.findByUsername("student_liu").orElse(null);
                User student5 = userRepository.findByUsername("student_zhu").orElse(null);

                Exam exam1 = examRepository.findByTitle("数学代数基础测验");
                Exam exam2 = examRepository.findByTitle("语文阅读理解测验");
                Exam exam3 = examRepository.findByTitle("英语语法测验");
                Exam exam4 = examRepository.findByTitle("数学综合测验");

                Question q1 = questionRepository.findById(1L).orElse(null);
                Question q2 = questionRepository.findById(2L).orElse(null);
                Question q3 = questionRepository.findById(3L).orElse(null);
                Question q4 = questionRepository.findById(4L).orElse(null);
                Question q5 = questionRepository.findById(5L).orElse(null);
                Question q6 = questionRepository.findById(6L).orElse(null);
                Question q7 = questionRepository.findById(7L).orElse(null);
                Question q8 = questionRepository.findById(8L).orElse(null);
                Question q9 = questionRepository.findById(9L).orElse(null);
                Question q10 = questionRepository.findById(10L).orElse(null);

                if (student1 != null && exam1 != null) {
                    createAnswerRecord(answerRecordRepository, student1.getId(), exam1.getId(), q1, "A", true, random);
                    createAnswerRecord(answerRecordRepository, student1.getId(), exam1.getId(), q2, "A", true, random);
                    createAnswerRecord(answerRecordRepository, student1.getId(), exam1.getId(), q4, "B", true, random);
                    createAnswerRecord(answerRecordRepository, student1.getId(), exam1.getId(), q5, "B", false, random);
                }

                if (student1 != null && exam2 != null) {
                    createAnswerRecord(answerRecordRepository, student1.getId(), exam2.getId(), q7, "C", true, random);
                    createAnswerRecord(answerRecordRepository, student1.getId(), exam2.getId(), q10, "A", true, random);
                }

                if (student1 != null && exam3 != null) {
                    createAnswerRecord(answerRecordRepository, student1.getId(), exam3.getId(), q8, "B", true, random);
                    createAnswerRecord(answerRecordRepository, student1.getId(), exam3.getId(), q9, "B", true, random);
                }

                if (student2 != null && exam1 != null) {
                    createAnswerRecord(answerRecordRepository, student2.getId(), exam1.getId(), q1, "A", true, random);
                    createAnswerRecord(answerRecordRepository, student2.getId(), exam1.getId(), q2, "B", false, random);
                    createAnswerRecord(answerRecordRepository, student2.getId(), exam1.getId(), q4, "B", true, random);
                    createAnswerRecord(answerRecordRepository, student2.getId(), exam1.getId(), q5, "A", true, random);
                }

                if (student2 != null && exam4 != null) {
                    createAnswerRecord(answerRecordRepository, student2.getId(), exam4.getId(), q1, "A", true, random);
                    createAnswerRecord(answerRecordRepository, student2.getId(), exam4.getId(), q2, "A", true, random);
                    createAnswerRecord(answerRecordRepository, student2.getId(), exam4.getId(), q3, "A", true, random);
                    createAnswerRecord(answerRecordRepository, student2.getId(), exam4.getId(), q4, "A", false, random);
                    createAnswerRecord(answerRecordRepository, student2.getId(), exam4.getId(), q5, "A", true, random);
                    createAnswerRecord(answerRecordRepository, student2.getId(), exam4.getId(), q6, "B", false, random);
                }

                if (student3 != null && exam1 != null) {
                    createAnswerRecord(answerRecordRepository, student3.getId(), exam1.getId(), q1, "B", false, random);
                    createAnswerRecord(answerRecordRepository, student3.getId(), exam1.getId(), q2, "A", true, random);
                    createAnswerRecord(answerRecordRepository, student3.getId(), exam1.getId(), q4, "C", false, random);
                    createAnswerRecord(answerRecordRepository, student3.getId(), exam1.getId(), q5, "A", true, random);
                }

                if (student3 != null && exam3 != null) {
                    createAnswerRecord(answerRecordRepository, student3.getId(), exam3.getId(), q8, "A", false, random);
                    createAnswerRecord(answerRecordRepository, student3.getId(), exam3.getId(), q9, "B", true, random);
                }

                if (student4 != null && exam2 != null) {
                    createAnswerRecord(answerRecordRepository, student4.getId(), exam2.getId(), q7, "A", false, random);
                    createAnswerRecord(answerRecordRepository, student4.getId(), exam2.getId(), q10, "C", false, random);
                }

                if (student4 != null && exam4 != null) {
                    createAnswerRecord(answerRecordRepository, student4.getId(), exam4.getId(), q1, "A", true, random);
                    createAnswerRecord(answerRecordRepository, student4.getId(), exam4.getId(), q2, "B", false, random);
                    createAnswerRecord(answerRecordRepository, student4.getId(), exam4.getId(), q3, "B", false, random);
                    createAnswerRecord(answerRecordRepository, student4.getId(), exam4.getId(), q4, "B", true, random);
                    createAnswerRecord(answerRecordRepository, student4.getId(), exam4.getId(), q5, "C", false, random);
                    createAnswerRecord(answerRecordRepository, student4.getId(), exam4.getId(), q6, "A", true, random);
                }

                if (student5 != null && exam1 != null) {
                    createAnswerRecord(answerRecordRepository, student5.getId(), exam1.getId(), q1, "A", true, random);
                    createAnswerRecord(answerRecordRepository, student5.getId(), exam1.getId(), q2, "A", true, random);
                    createAnswerRecord(answerRecordRepository, student5.getId(), exam1.getId(), q4, "B", true, random);
                    createAnswerRecord(answerRecordRepository, student5.getId(), exam1.getId(), q5, "A", true, random);
                }

                if (student5 != null && exam3 != null) {
                    createAnswerRecord(answerRecordRepository, student5.getId(), exam3.getId(), q8, "B", true, random);
                    createAnswerRecord(answerRecordRepository, student5.getId(), exam3.getId(), q9, "A", false, random);
                }
            }

            System.out.println("Initial data loaded successfully!");
            System.out.println("Admin: admin/123456");
            System.out.println("Teacher: teacher_zhang/123456");
            System.out.println("Teacher: teacher_li/123456");
            System.out.println("Students: student_zhou/wang/chen/liu/zhu, password: 123456");
        };
    }

    private void createAnswerRecord(AnswerRecordRepository repository, Long studentId, Long examId, Question question,
                                    String userAnswer, boolean isCorrect, Random random) {
        if (question == null) return;
        
        AnswerRecord record = new AnswerRecord();
        record.setStudentId(studentId);
        record.setExamId(examId);
        record.setQuestionId(question.getId());
        record.setAnswer(userAnswer);
        record.setCorrect(isCorrect);
        record.setScore(isCorrect ? (int) Math.round(100.0 / 4) : 0);
        record.setCreatedAt(LocalDateTime.now().minusDays(random.nextInt(7)).minusHours(random.nextInt(24)));
        repository.save(record);
    }
}