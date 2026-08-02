package com.deliverylens.project_task_service.dto;

import com.deliverylens.project_task_service.entity.TaskPriority;
import com.deliverylens.project_task_service.entity.TaskStatus;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskResponseDto {

    private Long id;

    private String taskName;

    private String description;

    private Long projectId;

    private Long assigneeId;

    private TaskStatus status;

    private TaskPriority priority;

    private LocalDate startDate;

    private LocalDate dueDate;

    private LocalDate completionDate;

    private Integer progressPercentage;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}