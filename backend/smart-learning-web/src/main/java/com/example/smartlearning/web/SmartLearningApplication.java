
package com.example.smartlearning.web;

import com.example.smartlearning.system.config.AiConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "com.example.smartlearning")
@EntityScan(basePackages = "com.example.smartlearning.common.entity")
@EnableJpaRepositories(basePackages = "com.example.smartlearning.system.repository")
@EnableConfigurationProperties(AiConfig.class)
public class SmartLearningApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartLearningApplication.class, args);
    }
}

