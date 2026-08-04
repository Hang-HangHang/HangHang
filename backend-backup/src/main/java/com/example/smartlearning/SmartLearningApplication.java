
package com.example.smartlearning;

import com.example.smartlearning.config.AiConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(AiConfig.class)
public class SmartLearningApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartLearningApplication.class, args);
    }
}

