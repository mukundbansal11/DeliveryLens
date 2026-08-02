package com.deliverylens.impact_analysis_service.dto.client;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
public class ProjectTaskResponseDto {

    private Long id;

    private String taskName;

    private String description;

    private Long projectId;

    private Long assigneeId;

    private String status;

    private String priority;

    private LocalDate startDate;

    private LocalDate dueDate;

    private LocalDate completionDate;

    private Integer progressPercentage;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}