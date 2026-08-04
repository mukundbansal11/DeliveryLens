package com.deliverylens.health_risk_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients
public class HealthRiskServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(HealthRiskServiceApplication.class, args);
	}

}
