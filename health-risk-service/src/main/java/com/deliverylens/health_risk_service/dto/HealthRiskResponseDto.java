package com.deliverylens.health_risk_service.dto;

import com.deliverylens.health_risk_service.enums.HealthStatus;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HealthRiskResponseDto {

    private Long projectId;

    private Integer healthScore;

    private HealthStatus healthStatus;

    private CategoryDeductionDto categoryDeductions;

    private List<RiskFactorDto> riskFactors;
}