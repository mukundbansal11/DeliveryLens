package com.deliverylens.impact_analysis_service.dto;

import com.deliverylens.impact_analysis_service.entity.ChangeRequestStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ChangeRequestDecisionDto {

    @NotNull(
            message = "Decision status is required"
    )
    private ChangeRequestStatus status;

    @NotNull(
            message = "Decided user ID is required"
    )
    @Positive(
            message = "Decided user ID must be greater than zero"
    )
    private Long decidedByUserId;

    private String decisionComment;
}