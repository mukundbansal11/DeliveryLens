package com.deliverylens.ai_insight_service.client;

import com.deliverylens.ai_insight_service.dto.HealthRiskResponseDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(
        name = "health-risk-service"
)
public interface HealthRiskClient {

    @GetMapping("/api/health-risks/{projectId}")
    HealthRiskResponseDto getHealthByProjectId(
            @PathVariable Long projectId
    );
}