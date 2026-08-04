package com.deliverylens.project_task_service.serviceimpl;

import com.deliverylens.project_task_service.dto.TaskRequestDto;
import com.deliverylens.project_task_service.dto.TaskResponseDto;
import com.deliverylens.project_task_service.entity.Project;
import com.deliverylens.project_task_service.entity.Task;
import com.deliverylens.project_task_service.mapper.TaskMapper;
import com.deliverylens.project_task_service.repository.BlockerRepository;
import com.deliverylens.project_task_service.repository.ProjectRepository;
import com.deliverylens.project_task_service.repository.TaskRepository;
import com.deliverylens.project_task_service.service.TaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import com.deliverylens.project_task_service.exception.ProjectNotFoundException;
import com.deliverylens.project_task_service.exception.TaskNotFoundException;
import com.deliverylens.project_task_service.repository.TaskDependencyRepository;
import com.deliverylens.project_task_service.entity.BlockerStatus;
import com.deliverylens.project_task_service.client.NotificationClient;
import com.deliverylens.project_task_service.dto.CreateNotificationRequestDto;

@Service
@RequiredArgsConstructor
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;

    private final ProjectRepository projectRepository;

    private final BlockerRepository blockerRepository;

    private final TaskDependencyRepository taskDependencyRepository;

    private final NotificationClient notificationClient;


    @Override
    public TaskResponseDto createTask(
            TaskRequestDto requestDto
    ) {

        Project project = projectRepository
                .findById(requestDto.getProjectId())
                .orElseThrow(() ->
                        new ProjectNotFoundException(
                                "Project not found with ID: "
                                        + requestDto.getProjectId()
                        )
                );

        Task task = Task.builder()
                .taskName(requestDto.getTaskName())
                .description(requestDto.getDescription())
                .project(project)
                .assigneeId(requestDto.getAssigneeId())
                .status(requestDto.getStatus())
                .priority(requestDto.getPriority())
                .startDate(requestDto.getStartDate())
                .dueDate(requestDto.getDueDate())
                .progressPercentage(
                        requestDto.getProgressPercentage()
                )
                .build();

        Task savedTask =
                taskRepository.save(task);

        CreateNotificationRequestDto
                notificationRequestDto =
                new CreateNotificationRequestDto();

        notificationRequestDto.setUserId(
                savedTask.getAssigneeId()
        );

        notificationRequestDto.setMessage(
                "You have been assigned a new task: "
                        + savedTask.getTaskName()
        );

        notificationClient.createNotification(
                notificationRequestDto
        );

        return TaskMapper.toResponseDto(
                savedTask
        );
    }

    @Override
    public List<TaskResponseDto> getAllTasks() {

        return taskRepository.findAll()
                .stream()
                .map(TaskMapper::toResponseDto)
                .toList();
    }

    @Override
    public List<TaskResponseDto> getTasksByProjectId(
            Long projectId
    ) {

        return taskRepository.findByProjectId(projectId)
                .stream()
                .map(TaskMapper::toResponseDto)
                .toList();
    }

    @Override
    public List<TaskResponseDto> getTasksByAssigneeId(
            Long assigneeId
    ) {

        return taskRepository.findByAssigneeId(assigneeId)
                .stream()
                .map(TaskMapper::toResponseDto)
                .toList();
    }

    @Override
    public TaskResponseDto getTaskById(
            Long id
    ) {

        Task task = taskRepository
                .findById(id)
                .orElseThrow(() ->
                        new TaskNotFoundException(
                                "Task not found with ID: " + id
                        )
                );

        return TaskMapper.toResponseDto(task);
    }

    @Override
    public TaskResponseDto updateTask(
            Long id,
            TaskRequestDto requestDto
    ) {

        Task task = taskRepository
                .findById(id)
                .orElseThrow(() ->
                        new TaskNotFoundException(
                                "Task not found with ID: " + id
                        )
                );

        Project project = projectRepository
                .findById(requestDto.getProjectId())
                .orElseThrow(() ->
                        new ProjectNotFoundException(
                                "Project not found with ID: "
                                        + requestDto.getProjectId()
                        )
                );

        task.setTaskName(
                requestDto.getTaskName()
        );

        task.setDescription(
                requestDto.getDescription()
        );

        task.setProject(project);

        task.setAssigneeId(
                requestDto.getAssigneeId()
        );

        task.setStatus(
                requestDto.getStatus()
        );

        task.setPriority(
                requestDto.getPriority()
        );

        task.setStartDate(
                requestDto.getStartDate()
        );

        task.setDueDate(
                requestDto.getDueDate()
        );

        task.setProgressPercentage(
                requestDto.getProgressPercentage()
        );

        if (
                requestDto.getStatus().name()
                        .equals("COMPLETED")
        ) {
            task.setCompletionDate(
                    LocalDate.now()
            );
        } else {
            task.setCompletionDate(null);
        }

        Task updatedTask =
                taskRepository.save(task);

        return TaskMapper.toResponseDto(
                updatedTask
        );
    }

    @Override
    public void deleteTask(Long id) {

        Task task = taskRepository
                .findById(id)
                .orElseThrow(() ->
                        new TaskNotFoundException(
                                "Task not found with ID: " + id
                        )
                );

        if (blockerRepository.existsByTaskId(id)) {

            throw new IllegalStateException(
                    "Task cannot be deleted because blocker history is linked to it."
            );
        }

        boolean hasDependencies =
                !taskDependencyRepository
                        .findBySourceTaskId(id)
                        .isEmpty()
                        ||
                        !taskDependencyRepository
                                .findByDependentTaskId(id)
                                .isEmpty();

        if (hasDependencies) {

            throw new IllegalStateException(
                    "Task cannot be deleted because task dependencies are linked to it."
            );
        }

        taskRepository.delete(task);
    }
}