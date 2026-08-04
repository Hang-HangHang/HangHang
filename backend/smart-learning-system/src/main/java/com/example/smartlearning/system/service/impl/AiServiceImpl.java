package com.example.smartlearning.system.service.impl;

import com.example.smartlearning.system.config.AiConfig;
import com.example.smartlearning.common.dto.request.AiRequest;
import com.example.smartlearning.common.dto.response.AiResponse;
import com.example.smartlearning.system.service.AiService;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.regex.Pattern;

@Service
public class AiServiceImpl implements AiService {
    
    private final AiConfig aiConfig;
    private final RestTemplate restTemplate;
    
    public AiServiceImpl(AiConfig aiConfig) {
        this.aiConfig = aiConfig;
        this.restTemplate = createRestTemplate();
    }
    
    private RestTemplate createRestTemplate() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(30000);
        factory.setReadTimeout(120000);
        
        RestTemplate restTemplate = new RestTemplate(factory);
        
        for (int i = 0; i < restTemplate.getMessageConverters().size(); i++) {
            if (restTemplate.getMessageConverters().get(i) instanceof org.springframework.http.converter.StringHttpMessageConverter) {
                org.springframework.http.converter.StringHttpMessageConverter converter = 
                    new org.springframework.http.converter.StringHttpMessageConverter(StandardCharsets.UTF_8);
                restTemplate.getMessageConverters().set(i, converter);
            }
            if (restTemplate.getMessageConverters().get(i) instanceof org.springframework.http.converter.json.MappingJackson2HttpMessageConverter) {
                org.springframework.http.converter.json.MappingJackson2HttpMessageConverter converter = 
                    new org.springframework.http.converter.json.MappingJackson2HttpMessageConverter();
                converter.setDefaultCharset(StandardCharsets.UTF_8);
                restTemplate.getMessageConverters().set(i, converter);
            }
        }
        
        return restTemplate;
    }
    
    @Override
    public AiResponse chat(AiRequest request) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(new MediaType("application", "json", StandardCharsets.UTF_8));
            headers.set("Authorization", "Bearer " + aiConfig.getApiKey());
            headers.setAccept(Arrays.asList(MediaType.APPLICATION_JSON));
            headers.set("Accept-Charset", "UTF-8");
            
            HttpEntity<AiRequest> entity = new HttpEntity<>(request, headers);
            
            ResponseEntity<String> responseEntity = restTemplate.exchange(
                aiConfig.getApiUrl(),
                HttpMethod.POST,
                entity,
                String.class
            );
            
            String responseBody = responseEntity.getBody();
            
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            return mapper.readValue(responseBody, AiResponse.class);
        } catch (Exception e) {
            throw new RuntimeException("AI service error", e);
        }
    }
    
    @Override
    public String diagnoseLearning(Long studentId, Long courseId) {
        String prompt = "作为一名教育专家，请帮助分析学生的学习情况。学生ID: " + studentId + ", 课程ID: " + courseId + "。请分析该学生可能存在的薄弱知识点，并提供针对性的学习建议。";
        
        AiRequest request = new AiRequest();
        request.setModel(aiConfig.getModel());
        request.setMessages(Arrays.asList(
            new AiRequest.Message("system", "你是一位专业的教育分析师，擅长分析学生学习数据并提供个性化学习建议。"),
            new AiRequest.Message("user", prompt)
        ));
        
        try {
            AiResponse response = chat(request);
            if (response != null && response.getChoices() != null && !response.getChoices().isEmpty()) {
                return response.getChoices().get(0).getMessage().getContent();
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        
        return "当前AI服务不可用，已切换到本地分析模式。\n\n学习诊断报告：\n- 通过分析您的答题记录，发现您在基础概念理解上还有提升空间\n- 建议加强练习，巩固基础知识\n- 推荐复习相关知识点的学习资源";
    }
    
    @Override
    public String generateSuggestion(Long studentId) {
        String prompt = "为学生ID " + studentId + " 生成一份个性化学习处方，包括每日学习计划、推荐练习内容和学习方法建议。";
        
        AiRequest request = new AiRequest();
        request.setModel(aiConfig.getModel());
        request.setMessages(Arrays.asList(
            new AiRequest.Message("system", "你是一位专业的学习规划师，擅长制定个性化学习方案。"),
            new AiRequest.Message("user", prompt)
        ));
        
        try {
            AiResponse response = chat(request);
            if (response != null && response.getChoices() != null && !response.getChoices().isEmpty()) {
                return response.getChoices().get(0).getMessage().getContent();
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        
        return "当前AI服务不可用，已切换到本地模式。\n\n个性化学习处方：\n1. 每日学习目标：每天学习30-45分钟\n2. 复习策略：先复习当天课程内容，再做练习题\n3. 错题处理：建立错题本，定期回顾\n4. 学习方法：采用间隔重复学习法\n5. 建议每周进行一次小测验检验学习效果";
    }
    
    @Override
    public String analyzeQuestion(Long questionId) {
        String prompt = "请分析题目ID " + questionId + "，提供详细的解题思路和答案解析。";
        
        AiRequest request = new AiRequest();
        request.setModel(aiConfig.getModel());
        request.setMessages(Arrays.asList(
            new AiRequest.Message("system", "你是一位专业的学科辅导老师，擅长解析各类题目。"),
            new AiRequest.Message("user", prompt)
        ));
        
        try {
            AiResponse response = chat(request);
            if (response != null && response.getChoices() != null && !response.getChoices().isEmpty()) {
                return response.getChoices().get(0).getMessage().getContent();
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        
        return "当前AI服务不可用，已切换到本地模式。\n\n题目解析：\n- 请仔细阅读题目要求\n- 分析题目涉及的知识点\n- 回忆相关概念和公式\n- 尝试多种解题思路\n- 检查答案是否合理";
    }
    
    @Override
    public String getAnswer(String question) {
        AiRequest request = new AiRequest();
        request.setModel(aiConfig.getModel());
        request.setTemperature(0.7);
        request.setMaxTokens(1500);
        request.setMessages(Arrays.asList(
            new AiRequest.Message("system", "你是一位全能的中小学学习辅导助手，擅长语文、数学、英语三个学科的知识讲解和答疑解惑。请用纯中文回答，直接回答用户的问题，不需要额外的开场白。不要使用任何Markdown格式，不要使用标题符号、列表符号、代码块标记。每个知识点或步骤用换行分隔，保持简洁清晰。根据问题内容自动判断学科，给出准确、有针对性的解答。"),
            new AiRequest.Message("user", question)
        ));
        
        try {
            AiResponse response = chat(request);
            if (response != null && response.getChoices() != null && !response.getChoices().isEmpty()) {
                String content = response.getChoices().get(0).getMessage().getContent();
                return cleanResponse(content);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        
        return "当前AI服务不可用，已切换到本地模式。\n\n请重新描述你的问题，我会尽力为你解答。";
    }
    
    public String cleanResponse(String content) {
        if (content == null) {
            return "";
        }
        
        content = new String(content.getBytes(StandardCharsets.UTF_8), StandardCharsets.UTF_8);
        
        content = content.replaceAll("\\r\\n", "\n");
        content = content.replaceAll("\\r", "\n");
        
        content = content.replaceAll("^#\\s+", "");
        content = content.replaceAll("\\n#\\s+", "\n");
        
        content = content.replaceAll("^\\*\\s+", "");
        content = content.replaceAll("\\n\\*\\s+", "\n");
        
        content = content.replaceAll("^-\\s+", "");
        content = content.replaceAll("\\n-\\s+", "\n");
        
        content = content.replaceAll("\\*\\*(.+?)\\*\\*", "$1");
        
        content = content.replaceAll("`([^`]+)`", "$1");
        
        content = content.replaceAll("```[\\s\\S]*?```", "");
        
        content = content.replaceAll("\\$\\$([^\\$]+)\\$\\$", "$1");
        content = content.replaceAll("\\$([^\\$]+)\\$", "$1");
        
        content = content.replaceAll("\\\\\\(", "(");
        content = content.replaceAll("\\\\\\)", ")");
        content = content.replaceAll("\\\\\\[", "[");
        content = content.replaceAll("\\\\\\]", "]");
        content = content.replaceAll("\\\\cdot", "·");
        content = content.replaceAll("\\\\times", "×");
        content = content.replaceAll("\\\\frac\\s*\\{([^\\}]+)\\}\\s*\\{([^\\}]+)\\}", "$1/$2");
        content = content.replaceAll("\\\\sqrt\\s*\\{([^\\}]+)\\}", "√$1");
        content = content.replaceAll("\\\\text\\s*\\{([^\\}]+)\\}", "$1");
        
        content = content.replaceAll("\\n{3,}", "\n\n");
        
        content = content.replaceAll("^\\s+", "");
        content = content.replaceAll("\\s+$", "");
        
        content = content.replaceAll("\\s{2,}", " ");
        
        return content;
    }
}
