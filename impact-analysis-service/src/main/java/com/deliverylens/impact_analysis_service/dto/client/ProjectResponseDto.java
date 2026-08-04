package com.deliverylens.impact_analysis_service.dto.client;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
public class ProjectResponseDto {

    private Long id;

    private String projectName;

    private String description;

    private Long projectManagerId;

    private String status;

    private String priority;

    private LocalDate startDate;

    private LocalDate plannedEndDate;

    private LocalDate actualEndDate;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}