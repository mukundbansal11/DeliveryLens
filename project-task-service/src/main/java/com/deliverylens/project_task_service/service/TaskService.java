package com.deliverylens.project_task_service.service;

import com.deliverylens.project_task_service.dto.TaskRequestDto;
import com.deliverylens.project_task_service.dto.TaskResponseDto;

import java.util.List;

public interface TaskService {

    TaskResponseDto createTask(
            TaskRequestDto requestDto
    );

    List<TaskResponseDto> getAllTasks();

    List<TaskResponseDto> getTasksByProjectId(Long projectId);

    List<TaskResponseDto> getTasksByAssigneeId(Long assigneeId);

    TaskResponseDto getTaskById(
            Long id
    );

    TaskResponseDto updateTask(
            Long id,
            TaskRequestDto requestDto
    );

    void deleteTask(
            Long id
    );
}