package com.deliverylens.project_task_service.dto;

import com.deliverylens.project_task_service.entity.ProjectPriority;
import com.deliverylens.project_task_service.entity.ProjectStatus;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectResponseDto {

    private Long id;

    private String projectName;

    private String description;

    private Long projectManagerId;

    private Long teamLeadId;

    private List<Long> teamMemberIds;

    private ProjectStatus status;

    private ProjectPriority priority;

    private LocalDate startDate;

    private LocalDate plannedEndDate;

    private LocalDate actualEndDate;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}