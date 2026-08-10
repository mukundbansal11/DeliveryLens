package com.deliverylens.health_risk_service.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RiskFactorDto {

    private String title;
    private String severity; // CRITICAL, HIGH, MEDIUM
    private String impactDescription;
    private String sourceCategory; // CRITICAL_PATH, BLOCKER, TASK_SCHEDULE, DELAY_IMPACT
    private int rankScore;
}
