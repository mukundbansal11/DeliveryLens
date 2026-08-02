package com.deliverylens.project_task_service.dto;

import com.deliverylens.project_task_service.entity.MilestoneStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class MilestoneResponseDto {

    private Long id;

    private String milestoneName;

    private String description;

    private LocalDate targetDate;

    private MilestoneStatus status;

    private Long projectId;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}