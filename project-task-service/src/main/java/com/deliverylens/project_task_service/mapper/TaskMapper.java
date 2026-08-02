package com.deliverylens.project_task_service.mapper;

import com.deliverylens.project_task_service.dto.TaskResponseDto;
import com.deliverylens.project_task_service.entity.Task;

public class TaskMapper {

    public static TaskResponseDto toResponseDto(Task task) {

        return TaskResponseDto.builder()
                .id(task.getId())
                .taskName(task.getTaskName())
                .description(task.getDescription())
                .projectId(task.getProject().getId())
                .assigneeId(task.getAssigneeId())
                .status(task.getStatus())
                .priority(task.getPriority())
                .startDate(task.getStartDate())
                .dueDate(task.getDueDate())
                .completionDate(task.getCompletionDate())
                .progressPercentage(task.getProgressPercentage())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }
}