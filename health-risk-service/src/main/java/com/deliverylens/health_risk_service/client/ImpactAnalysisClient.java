package com.deliverylens.health_risk_service.client;

import com.deliverylens.health_risk_service.dto.DelayImpactResponseDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(
        name = "impact-analysis-service"
)
public interface ImpactAnalysisClient {

    @GetMapping("/api/delay-impacts/project/{projectId}")
    List<DelayImpactResponseDto> getDelayImpactsByProjectId(
            @PathVariable Long projectId
    );
}
