package com.deliverylens.ai_insight_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients
public class AiInsightServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(AiInsightServiceApplication.class, args);
	}

}
