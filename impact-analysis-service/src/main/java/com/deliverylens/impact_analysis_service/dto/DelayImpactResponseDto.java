package com.deliverylens.impact_analysis_service.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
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