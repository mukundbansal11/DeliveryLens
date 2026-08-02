package com.deliverylens.project_task_service.mapper;

import com.deliverylens.project_task_service.dto.TaskDependencyResponseDto;
import com.deliverylens.project_task_service.entity.TaskDependency;
import org.springframework.stereotype.Component;

@Component
public class TaskDependencyMapper {

    public TaskDependencyResponseDto
    toResponseDto(
            TaskDependency taskDependency
    ) {

        TaskDependencyResponseDto responseDto =
                new TaskDependencyResponseDto();

        responseDto.setId(
                taskDependency.getId()
        );

        responseDto.setSourceTaskId(
                taskDependency
                        .getSourceTask()
                        .getId()
        );

        responseDto.setSourceTaskName(
                taskDependency
                        .getSourceTask()
                        .getTaskName()
        );

        responseDto.setDependentTaskId(
                taskDependency
                        .getDependentTask()
                        .getId()
        );

        responseDto.setDependentTaskName(
                taskDependency
                        .getDependentTask()
                        .getTaskName()
        );

        responseDto.setDependencyType(
                taskDependency
                        .getDependencyType()
        );

        responseDto.setCreatedAt(
                taskDependency.getCreatedAt()
        );

        return responseDto;
    }
}