package com.deliverylens.impact_analysis_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateChangeRequestDto {

    @NotNull(
            message = "Project ID is required"
    )
    @Positive(
            message = "Project ID must be greater than zero"
    )
    private Long projectId;

    @NotBlank(
            message = "Change request title is required"
    )
    private String title;

    @NotBlank(
            message = "Change request description is required"
    )
    private String description;

    @NotNull(
            message = "Submitted user ID is required"
    )
    @Positive(
            message = "Submitted user ID must be greater than zero"
    )
    private Long submittedByUserId;
}