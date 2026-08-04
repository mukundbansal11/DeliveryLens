package com.deliverylens.health_risk_service.service;

import com.deliverylens.health_risk_service.dto.HealthRiskResponseDto;

import java.util.List;

public interface HealthRiskService {

    HealthRiskResponseDto calculateHealth(
            Long projectId
    );

    List<HealthRiskResponseDto> getHealthHistory(
            Long projectId
    );

    HealthRiskResponseDto getLatestHealth(
            Long projectId
    );
}