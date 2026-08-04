package com.deliverylens.ai_insight_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HealthRiskResponseDto {

    private Long projectId;

    private Integer healthScore;

    private String healthStatus;
}