package com.deliverylens.impact_analysis_service.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AnalyzeDelayImpactRequestDto {

    @NotNull(message = "Project ID is required")
    private Long projectId;

    @NotNull(message = "Delayed task ID is required")
    private Long delayedTaskId;

    @NotNull(message = "Delay days are required")
    @Positive(message = "Delay days must be greater than 0")
    private Integer delayDays;

    @NotNull(message = "Analyzed by user ID is required")
    private Long analyzedByUserId;
}