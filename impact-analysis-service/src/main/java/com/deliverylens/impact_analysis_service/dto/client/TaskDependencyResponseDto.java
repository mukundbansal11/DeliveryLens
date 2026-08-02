package com.deliverylens.impact_analysis_service.dto.client;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class TaskDependencyResponseDto {

    private Long id;

    private Long sourceTaskId;

    private String sourceTaskName;

    private Long dependentTaskId;

    private String dependentTaskName;

    private String dependencyType;

    private LocalDateTime createdAt;
}