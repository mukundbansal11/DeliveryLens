package com.deliverylens.impact_analysis_service.dto;

import com.deliverylens.impact_analysis_service.entity.ChangeRequestStatus;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class ChangeRequestResponseDto {

    private Long id;

    private Long projectId;

    private String title;

    private String description;

    private ChangeRequestStatus status;

    private Integer estimatedEffortHours;

    private Integer estimatedScheduleImpactDays;

    private Boolean criticalPathAffected;

    private Boolean highImpact;

    private Long submittedByUserId;

    private Long assessedByUserId;

    private Long decidedByUserId;

    private LocalDateTime decisionDate;

    private String assessmentSummary;

    private String decisionComment;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}