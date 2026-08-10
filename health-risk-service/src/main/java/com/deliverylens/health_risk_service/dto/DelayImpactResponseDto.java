package com.deliverylens.health_risk_service.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DelayImpactResponseDto {

    private Long id;
    private Long projectId;
    private Long delayedTaskId;
    private Integer delayDays;
    private List<Long> affectedTaskIds;
    private Integer estimatedScheduleImpactDays;
    private Boolean criticalPathAffected;
    private Boolean highImpact;
    private String impactSummary;
    private Long analyzedByUserId;
    private LocalDateTime analyzedAt;
}
