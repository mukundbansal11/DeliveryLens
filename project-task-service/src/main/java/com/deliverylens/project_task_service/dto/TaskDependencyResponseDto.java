package com.deliverylens.project_task_service.dto;

import com.deliverylens.project_task_service.entity.DependencyType;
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

    private DependencyType dependencyType;

    private LocalDateTime createdAt;
}