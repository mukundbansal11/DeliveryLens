package com.deliverylens.project_task_service.serviceimpl;

import com.deliverylens.project_task_service.dto.CriticalPathResponseDto;
import com.deliverylens.project_task_service.dto.TaskScheduleDto;
import com.deliverylens.project_task_service.entity.Project;
import com.deliverylens.project_task_service.entity.Task;
import com.deliverylens.project_task_service.entity.TaskDependency;
import com.deliverylens.project_task_service.exception.ProjectNotFoundException;
import com.deliverylens.project_task_service.repository.ProjectRepository;
import com.deliverylens.project_task_service.repository.TaskDependencyRepository;
import com.deliverylens.project_task_service.repository.TaskRepository;
import com.deliverylens.project_task_service.service.CriticalPathService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CriticalPathServiceImpl implements CriticalPathService {

    private final TaskRepository taskRepository;
    private final TaskDependencyRepository taskDependencyRepository;
    private final ProjectRepository projectRepository;

    @Override
    public CriticalPathResponseDto calculateCriticalPath(Long projectId) {

        // 1. Fetch Project & Tasks
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ProjectNotFoundException("Project not found with ID: " + projectId));

        List<Task> tasks = taskRepository.findByProjectId(projectId);

        if (tasks.isEmpty()) {
            return CriticalPathResponseDto.builder()
                    .projectId(projectId)
                    .projectDurationDays(0)
                    .projectedFinishDate(project.getStartDate())
                    .criticalTaskIds(List.of())
                    .taskSchedule(List.of())
                    .build();
        }

        List<TaskDependency> dependencies = taskDependencyRepository.findBySourceTaskProjectId(projectId);

        // 2. Simple maps for tracking
        Map<Long, Task> taskById = new HashMap<>();
        Map<Long, Integer> duration = new HashMap<>();
        Map<Long, List<Long>> parentTasks = new HashMap<>();

        for (Task task : tasks) {
            taskById.put(task.getId(), task);
            duration.put(task.getId(), durationInDaysFor(task));
            parentTasks.put(task.getId(), new ArrayList<>());
        }

        // Fill prerequisites (kaunsa task kiske baad chalega)
        for (TaskDependency dep : dependencies) {
            Long parentId = dep.getSourceTask().getId();
            Long childId = dep.getDependentTask().getId();
            if (parentTasks.containsKey(childId)) {
                parentTasks.get(childId).add(parentId);
            }
        }

        Map<Long, Integer> earliestStart = new HashMap<>();
        Map<Long, Integer> earliestFinish = new HashMap<>();

        // 3. Simple Loop: Calculate Start and Finish days
        for (int pass = 0; pass < tasks.size(); pass++) {
            for (Task task : tasks) {
                Long taskId = task.getId();
                int maxParentFinishDay = 0;

                // Parent task ke finish hone par hi child shuru hoga
                for (Long parentId : parentTasks.get(taskId)) {
                    if (earliestFinish.containsKey(parentId)) {
                        maxParentFinishDay = Math.max(maxParentFinishDay, earliestFinish.get(parentId));
                    }
                }

                earliestStart.put(taskId, maxParentFinishDay);
                earliestFinish.put(taskId, maxParentFinishDay + duration.get(taskId));
            }
        }

        // Project duration = Maximum finish day among all tasks
        int projectDurationDays = earliestFinish.values().stream()
                .mapToInt(Integer::intValue)
                .max()
                .orElse(0);

        List<TaskScheduleDto> taskSchedule = new ArrayList<>();
        List<Long> criticalTaskIds = new ArrayList<>();

        // 4. Calculate Slack and Mark Critical Tasks
        for (Task task : tasks) {
            Long taskId = task.getId();
            int eStart = earliestStart.get(taskId);
            int eFinish = earliestFinish.get(taskId);

            // Basic Slack Logic: Distance to Project Finish
            int slack = projectDurationDays - eFinish;

            // Critical if no buffer left (Slack == 0)
            boolean isCritical = (slack == 0);

            if (isCritical) {
                criticalTaskIds.add(taskId);
            }

            taskSchedule.add(
                    TaskScheduleDto.builder()
                            .taskId(taskId)
                            .taskName(task.getTaskName())
                            .durationDays(duration.get(taskId))
                            .earliestStartDay(eStart)
                            .earliestFinishDay(eFinish)
                            .latestStartDay(eStart + slack)
                            .latestFinishDay(eFinish + slack)
                            .slackDays(slack)
                            .critical(isCritical)
                            .build()
            );
        }

        return CriticalPathResponseDto.builder()
                .projectId(projectId)
                .projectDurationDays(projectDurationDays)
                .projectedFinishDate(
                        project.getStartDate() != null
                                ? project.getStartDate().plusDays(projectDurationDays)
                                : null
                )
                .criticalTaskIds(criticalTaskIds)
                .taskSchedule(taskSchedule)
                .build();
    }

    private int durationInDaysFor(Task task) {
        if (task.getStartDate() == null || task.getDueDate() == null) {
            return 1;
        }
        long days = ChronoUnit.DAYS.between(task.getStartDate(), task.getDueDate());
        return (int) Math.max(1, days);
    }
}