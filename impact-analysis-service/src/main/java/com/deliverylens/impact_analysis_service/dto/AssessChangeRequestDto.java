package com.deliverylens.impact_analysis_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AssessChangeRequestDto {

    @NotNull(
            message = "Estimated effort is required"
    )
    @PositiveOrZero(
            message = "Estimated effort cannot be negative"
    )
    private Integer estimatedEffortHours;

    @NotNull(
            message = "Estimated schedule impact is required"
    )
    @PositiveOrZero(
            message = "Estimated schedule impact cannot be negative"
    )
    private Integer estimatedScheduleImpactDays;

    @NotNull(
            message = "Critical path impact is required"
    )
    private Boolean criticalPathAffected;

    @NotBlank(
            message = "Assessment summary is required"
    )
    private String assessmentSummary;

    @NotNull(
            message = "Assessed user ID is required"
    )
    @Positive(
            message = "Assessed user ID must be greater than zero"
    )
    private Long assessedByUserId;
}