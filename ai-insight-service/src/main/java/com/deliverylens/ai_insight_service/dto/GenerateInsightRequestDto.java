package com.deliverylens.ai_insight_service.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class GenerateInsightRequestDto {

    @NotNull(message = "Project ID is required")
    private Long projectId;
}