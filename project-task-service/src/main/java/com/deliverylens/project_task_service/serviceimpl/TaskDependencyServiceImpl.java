package com.deliverylens.project_task_service.serviceimpl;

import com.deliverylens.project_task_service.dto.CreateTaskDependencyRequestDto;
import com.deliverylens.project_task_service.dto.TaskDependencyResponseDto;
import com.deliverylens.project_task_service.entity.Task;
import com.deliverylens.project_task_service.entity.TaskDependency;
import com.deliverylens.project_task_service.exception.CircularDependencyException;
import com.deliverylens.project_task_service.exception.DuplicateTaskDependencyException;
import com.deliverylens.project_task_service.exception.InvalidTaskDependencyException;
import com.deliverylens.project_task_service.exception.TaskNotFoundException;
import com.deliverylens.project_task_service.mapper.TaskDependencyMapper;
import com.deliverylens.project_task_service.repository.TaskDependencyRepository;
import com.deliverylens.project_task_service.repository.TaskRepository;
import com.deliverylens.project_task_service.service.TaskDependencyService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskDependencyServiceImpl
        implements TaskDependencyService {

    private final TaskDependencyRepository
            taskDependencyRepository;

    private final TaskRepository
            taskRepository;

    private final TaskDependencyMapper
            taskDependencyMapper;

    @Override
    public TaskDependencyResponseDto
    createDependency(
            CreateTaskDependencyRequestDto requestDto
    ) {

        Task sourceTask =
                taskRepository
                        .findById(
                                requestDto
                                        .getSourceTaskId()
                        )
                        .orElseThrow(
                                () ->
                                        new TaskNotFoundException(
                                                "Source task not found with ID: "
                                                        + requestDto
                                                        .getSourceTaskId()
                                        )
                        );

        Task dependentTask =
                taskRepository
                        .findById(
                                requestDto
                                        .getDependentTaskId()
                        )
                        .orElseThrow(
                                () ->
                                        new TaskNotFoundException(
                                                "Dependent task not found with ID: "
                                                        + requestDto
                                                        .getDependentTaskId()
                                        )
                        );

        if (
                sourceTask.getId()
                        .equals(
                                dependentTask.getId()
                        )
        ) {
            throw new InvalidTaskDependencyException(
                    "A task cannot depend on itself"
            );
        }

        if (
                !sourceTask
                        .getProject()
                        .getId()
                        .equals(
                                dependentTask
                                        .getProject()
                                        .getId()
                        )
        ) {
            throw new InvalidTaskDependencyException(
                    "Both tasks must belong to the same project"
            );
        }

        boolean dependencyExists =
                taskDependencyRepository
                        .existsBySourceTaskIdAndDependentTaskId(
                                sourceTask.getId(),
                                dependentTask.getId()
                        );

        if (dependencyExists) {
            throw new DuplicateTaskDependencyException(
                    "This task dependency already exists"
            );
        }

        if (
                createsCircularDependency(
                        sourceTask.getId(),
                        dependentTask.getId()
                )
        ) {
            throw new CircularDependencyException(
                    "This dependency would create a circular dependency"
            );
        }

        TaskDependency taskDependency =
                TaskDependency
                        .builder()
                        .sourceTask(sourceTask)
                        .dependentTask(dependentTask)
                        .dependencyType(
                                requestDto
                                        .getDependencyType()
                        )
                        .build();

        TaskDependency savedDependency =
                taskDependencyRepository
                        .save(taskDependency);

        return taskDependencyMapper
                .toResponseDto(
                        savedDependency
                );
    }

    @Override
    public List<TaskDependencyResponseDto>
    getDependenciesByProjectId(
            Long projectId
    ) {

        return taskDependencyRepository
                .findBySourceTaskProjectId(
                        projectId
                )
                .stream()
                .map(
                        taskDependencyMapper
                                ::toResponseDto
                )
                .toList();
    }

    @Override
    public void deleteDependency(
            Long dependencyId
    ) {

        TaskDependency taskDependency =
                taskDependencyRepository
                        .findById(dependencyId)
                        .orElseThrow(
                                () ->
                                        new InvalidTaskDependencyException(
                                                "Task dependency not found with ID: "
                                                        + dependencyId
                                        )
                        );

        taskDependencyRepository
                .delete(taskDependency);
    }

    private boolean createsCircularDependency(
            Long sourceTaskId,
            Long dependentTaskId
    ) {

        return hasPath(
                dependentTaskId,
                sourceTaskId
        );
    }

    private boolean hasPath(
            Long currentTaskId,
            Long targetTaskId
    ) {

        if (
                currentTaskId.equals(
                        targetTaskId
                )
        ) {
            return true;
        }

        List<TaskDependency>
                outgoingDependencies =
                taskDependencyRepository
                        .findBySourceTaskId(
                                currentTaskId
                        );

        for (
                TaskDependency dependency
                : outgoingDependencies
        ) {

            Long nextTaskId =
                    dependency
                            .getDependentTask()
                            .getId();

            if (
                    hasPath(
                            nextTaskId,
                            targetTaskId
                    )
            ) {
                return true;
            }
        }

        return false;
    }
}