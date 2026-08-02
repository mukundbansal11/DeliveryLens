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

/**
 * Calculates the critical path of a project using the Critical Path Method (CPM):
 * a forward pass to find the earliest start/finish for every task, a backward
 * pass to find the latest start/finish, and slack = latestStart - earliestStart.
 * Tasks with zero slack make up the critical path — delaying any one of them
 * delays the whole project.
 */
@Service
@RequiredArgsConstructor
public class CriticalPathServiceImpl implements CriticalPathService {

    private final TaskRepository taskRepository;

    private final TaskDependencyRepository taskDependencyRepository;

    private final ProjectRepository projectRepository;

    @Override
    public CriticalPathResponseDto calculateCriticalPath(Long projectId) {

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() ->
                        new ProjectNotFoundException(
                                "Project not found with ID: " + projectId
                        )
                );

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

        List<TaskDependency> dependencies =
                taskDependencyRepository.findBySourceTaskProjectId(projectId);

        Map<Long, Task> taskById = new HashMap<>();
        for (Task task : tasks) {
            taskById.put(task.getId(), task);
        }

        Map<Long, List<Long>> successors = new HashMap<>();
        Map<Long, List<Long>> predecessors = new HashMap<>();
        Map<Long, Integer> inDegree = new HashMap<>();

        for (Task task : tasks) {
            successors.put(task.getId(), new ArrayList<>());
            predecessors.put(task.getId(), new ArrayList<>());
            inDegree.put(task.getId(), 0);
        }

        for (TaskDependency dependency : dependencies) {

            Long sourceId = dependency.getSourceTask().getId();
            Long dependentId = dependency.getDependentTask().getId();

            // Only consider edges between tasks that are actually in this project
            if (!taskById.containsKey(sourceId) || !taskById.containsKey(dependentId)) {
                continue;
            }

            successors.get(sourceId).add(dependentId);
            predecessors.get(dependentId).add(sourceId);
            inDegree.put(dependentId, inDegree.get(dependentId) + 1);
        }

        List<Long> topologicalOrder = computeTopologicalOrder(tasks, successors, inDegree);

        Map<Long, Integer> duration = new HashMap<>();
        for (Task task : tasks) {
            duration.put(task.getId(), durationInDaysFor(task));
        }

        // Forward pass — earliest start / earliest finish
        Map<Long, Integer> earliestStart = new HashMap<>();
        Map<Long, Integer> earliestFinish = new HashMap<>();

        for (Long taskId : topologicalOrder) {

            int start = 0;
            for (Long predecessorId : predecessors.get(taskId)) {
                start = Math.max(start, earliestFinish.get(predecessorId));
            }

            earliestStart.put(taskId, start);
            earliestFinish.put(taskId, start + duration.get(taskId));
        }

        int projectDurationDays = earliestFinish.values()
                .stream()
                .mapToInt(Integer::intValue)
                .max()
                .orElse(0);

        // Backward pass — latest start / latest finish
        Map<Long, Integer> latestStart = new HashMap<>();
        Map<Long, Integer> latestFinish = new HashMap<>();

        List<Long> reverseOrder = new ArrayList<>(topologicalOrder);
        Collections.reverse(reverseOrder);

        for (Long taskId : reverseOrder) {

            int finish = projectDurationDays;
            for (Long successorId : successors.get(taskId)) {
                finish = Math.min(finish, latestStart.get(successorId));
            }

            latestFinish.put(taskId, finish);
            latestStart.put(taskId, finish - duration.get(taskId));
        }

        List<TaskScheduleDto> taskSchedule = new ArrayList<>();
        List<Long> criticalTaskIds = new ArrayList<>();

        for (Long taskId : topologicalOrder) {

            int slack = latestStart.get(taskId) - earliestStart.get(taskId);
            boolean critical = slack == 0;

            if (critical) {
                criticalTaskIds.add(taskId);
            }

            taskSchedule.add(
                    TaskScheduleDto.builder()
                            .taskId(taskId)
                            .taskName(taskById.get(taskId).getTaskName())
                            .durationDays(duration.get(taskId))
                            .earliestStartDay(earliestStart.get(taskId))
                            .earliestFinishDay(earliestFinish.get(taskId))
                            .latestStartDay(latestStart.get(taskId))
                            .latestFinishDay(latestFinish.get(taskId))
                            .slackDays(slack)
                            .critical(critical)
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

    /**
     * Kahn's algorithm. Dependency creation already blocks cycles, but if a task
     * has no incoming edges yet is never reached (would only happen on a data
     * inconsistency), it's still included at the head of the order.
     */
    private List<Long> computeTopologicalOrder(
            List<Task> tasks,
            Map<Long, List<Long>> successors,
            Map<Long, Integer> inDegree
    ) {

        Map<Long, Integer> workingInDegree = new HashMap<>(inDegree);
        Deque<Long> queue = new ArrayDeque<>();

        for (Task task : tasks) {
            if (workingInDegree.get(task.getId()) == 0) {
                queue.add(task.getId());
            }
        }

        List<Long> order = new ArrayList<>();

        while (!queue.isEmpty()) {

            Long current = queue.poll();
            order.add(current);

            for (Long successorId : successors.get(current)) {

                int updatedDegree = workingInDegree.get(successorId) - 1;
                workingInDegree.put(successorId, updatedDegree);

                if (updatedDegree == 0) {
                    queue.add(successorId);
                }
            }
        }

        // Safety net: if a cycle somehow exists, append any remaining tasks
        // so the calculation still completes instead of silently dropping them.
        if (order.size() < tasks.size()) {
            for (Task task : tasks) {
                if (!order.contains(task.getId())) {
                    order.add(task.getId());
                }
            }
        }

        return order;
    }

    private int durationInDaysFor(Task task) {

        if (task.getStartDate() == null || task.getDueDate() == null) {
            return 1;
        }

        long days = ChronoUnit.DAYS.between(task.getStartDate(), task.getDueDate());

        return (int) Math.max(1, days);
    }
}
