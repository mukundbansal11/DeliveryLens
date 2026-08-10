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

    private final com.deliverylens.project_task_service.repository.ProjectMemberRepository projectMemberRepository;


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
        validateAssigneeProjectMember(project, requestDto.getAssigneeId());
        validateTaskDates(project, requestDto);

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
        CreateNotificationRequestDto
                teamLeadNotification =
                new CreateNotificationRequestDto();

        teamLeadNotification.setUserId(
                savedTask
                        .getProject()
                        .getTeamLeadId()
        );

        teamLeadNotification.setMessage(
                "A new task has been created in your project: "
                        + savedTask.getTaskName()
        );

        notificationClient.createNotification(
                teamLeadNotification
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
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ProjectNotFoundException("Project not found with ID: " + projectId));

        org.springframework.security.core.Authentication auth =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof com.deliverylens.project_task_service.security.UserPrincipal principal) {
            String role = principal.getRole();
            Long userId = principal.getUserId();
            if ("PROJECT_MANAGER".equalsIgnoreCase(role)) {
                if (!userId.equals(project.getProjectManagerId())) {
                    throw new org.springframework.security.access.AccessDeniedException("Access denied: You are not authorized to view tasks for this project.");
                }
            } else if ("TEAM_LEAD".equalsIgnoreCase(role)) {
                if (project.getTeamLeadId() == null || !userId.equals(project.getTeamLeadId())) {
                    throw new org.springframework.security.access.AccessDeniedException("Access denied: You are not authorized to view tasks for this project.");
                }
            } else if ("TEAM_MEMBER".equalsIgnoreCase(role)) {
                boolean isMember = projectMemberRepository.existsByProjectIdAndUserId(projectId, userId);
                boolean isAssigned = taskRepository.existsByProjectIdAndAssigneeId(projectId, userId);
                if (!isMember && !isAssigned) {
                    throw new org.springframework.security.access.AccessDeniedException("Access denied: You are not assigned to this project team.");
                }
            }
        }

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

        org.springframework.security.core.Authentication auth =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof com.deliverylens.project_task_service.security.UserPrincipal principal) {
            if ("TEAM_MEMBER".equalsIgnoreCase(principal.getRole())) {
                if (principal.getUserId() != null && !task.getAssigneeId().equals(principal.getUserId())) {
                    throw new org.springframework.security.access.AccessDeniedException("You are only authorized to update tasks assigned to yourself.");
                }
                if (!task.getTaskName().equals(requestDto.getTaskName()) ||
                    !task.getAssigneeId().equals(requestDto.getAssigneeId()) ||
                    task.getPriority() != requestDto.getPriority() ||
                    (task.getStartDate() != null && !task.getStartDate().equals(requestDto.getStartDate())) ||
                    (task.getDueDate() != null && !task.getDueDate().equals(requestDto.getDueDate()))) {
                    throw new org.springframework.security.access.AccessDeniedException("TEAM_MEMBER is only authorized to update task status and progress percentage.");
                }
            }
        }


        Project project = projectRepository
                .findById(requestDto.getProjectId())
                .orElseThrow(() ->
                        new ProjectNotFoundException(
                                "Project not found with ID: "
                                        + requestDto.getProjectId()
                        )
                );
        validateAssigneeProjectMember(project, requestDto.getAssigneeId());
        validateTaskDates(
                project,
                requestDto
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

    private void validateTaskDates(
            Project project,
            TaskRequestDto requestDto
    ) {

        LocalDate taskStartDate =
                requestDto.getStartDate();

        LocalDate taskDueDate =
                requestDto.getDueDate();

        if (
                taskStartDate.isBefore(
                        project.getStartDate()
                )
        ) {

            throw new IllegalArgumentException(
                    "Task start date cannot be before the project start date."
            );
        }

        if (
                taskDueDate.isAfter(
                        project.getPlannedEndDate()
                )
        ) {

            throw new IllegalArgumentException(
                    "Task due date cannot be after the project planned end date."
            );
        }

        if (
                taskDueDate.isBefore(
                        taskStartDate
                )
        ) {

            throw new IllegalArgumentException(
                    "Task due date cannot be before the task start date."
            );
        }
    }

    private void validateAssigneeProjectMember(Project project, Long assigneeId) {
        if (assigneeId != null && assigneeId > 0) {
            boolean isMember = projectMemberRepository.existsByProjectIdAndUserId(project.getId(), assigneeId);
            boolean isTaskAssignee = taskRepository.existsByProjectIdAndAssigneeId(project.getId(), assigneeId);
            if (!isMember && !isTaskAssignee) {
                throw new org.springframework.security.access.AccessDeniedException("Task assignee must be an assigned member of this project team.");
            }
        }
    }
}