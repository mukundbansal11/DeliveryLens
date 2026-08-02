package com.deliverylens.project_task_service.service;

import com.deliverylens.project_task_service.dto.CreateTaskDependencyRequestDto;
import com.deliverylens.project_task_service.dto.TaskDependencyResponseDto;

import java.util.List;

public interface TaskDependencyService {

    TaskDependencyResponseDto createDependency(
            CreateTaskDependencyRequestDto requestDto
    );

    List<TaskDependencyResponseDto>
    getDependenciesByProjectId(
            Long projectId
    );

    void deleteDependency(
            Long dependencyId
    );
}