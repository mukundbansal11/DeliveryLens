package com.deliverylens.impact_analysis_service.serviceimpl;

import com.deliverylens.impact_analysis_service.client.ProjectTaskClient;
import com.deliverylens.impact_analysis_service.dto.AnalyzeDelayImpactRequestDto;
import com.deliverylens.impact_analysis_service.dto.DelayImpactResponseDto;
import com.deliverylens.impact_analysis_service.dto.client.CriticalPathResponseDto;
import com.deliverylens.impact_analysis_service.dto.client.ProjectTaskResponseDto;
import com.deliverylens.impact_analysis_service.dto.client.TaskDependencyResponseDto;
import com.deliverylens.impact_analysis_service.dto.client.TaskScheduleDto;
import com.deliverylens.impact_analysis_service.entity.DelayImpact;
import com.deliverylens.impact_analysis_service.exception.DelayImpactNotFoundException;
import com.deliverylens.impact_analysis_service.mapper.DelayImpactMapper;
import com.deliverylens.impact_analysis_service.repository.DelayImpactRepository;
import com.deliverylens.impact_analysis_service.service.DelayImpactService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DelayImpactServiceImpl implements DelayImpactService {

    private final DelayImpactRepository delayImpactRepository;
    private final DelayImpactMapper delayImpactMapper;
    private final ProjectTaskClient projectTaskClient;

    @Override
    public DelayImpactResponseDto analyzeDelayImpact(AnalyzeDelayImpactRequestDto requestDto) {
        ProjectTaskResponseDto delayedTask = projectTaskClient.getTaskById(requestDto.getDelayedTaskId());

        if (!delayedTask.getProjectId().equals(requestDto.getProjectId())) {
            throw new IllegalArgumentException("The delayed task does not belong to the provided project");
        }

        List<TaskDependencyResponseDto> dependencies = projectTaskClient.getDependenciesByProjectId(requestDto.getProjectId());
        CriticalPathResponseDto criticalPath = projectTaskClient.getCriticalPath(requestDto.getProjectId());

        List<Long> affectedTaskIds = findAffectedTaskIds(requestDto.getDelayedTaskId(), dependencies);

        boolean criticalPathAffected = criticalPath.getCriticalTaskIds().contains(requestDto.getDelayedTaskId());

        int taskSlackDays = extractTaskSlack(requestDto.getDelayedTaskId(), criticalPath);

        int estimatedScheduleImpactDays = calculateScheduleImpact(
                requestDto.getDelayDays(),
                criticalPathAffected,
                taskSlackDays
        );

        boolean highImpact = criticalPathAffected || estimatedScheduleImpactDays >= 5;

        DelayImpact delayImpact = new DelayImpact();
        delayImpact.setProjectId(requestDto.getProjectId());
        delayImpact.setDelayedTaskId(requestDto.getDelayedTaskId());
        delayImpact.setDelayDays(requestDto.getDelayDays());
        delayImpact.setEstimatedScheduleImpactDays(estimatedScheduleImpactDays);
        delayImpact.setCriticalPathAffected(criticalPathAffected);
        delayImpact.setHighImpact(highImpact);
        delayImpact.setImpactSummary(createImpactSummary(
                requestDto.getDelayDays(),
                affectedTaskIds.size(),
                estimatedScheduleImpactDays,
                criticalPathAffected
        ));
        delayImpact.setAnalyzedByUserId(requestDto.getAnalyzedByUserId());
        delayImpact.setAnalyzedAt(LocalDateTime.now());

        DelayImpact savedDelayImpact = delayImpactRepository.save(delayImpact);

        DelayImpactResponseDto responseDto = delayImpactMapper.toResponseDto(savedDelayImpact);
        responseDto.setAffectedTaskIds(affectedTaskIds);

        return responseDto;
    }

    @Override
    public DelayImpactResponseDto getDelayImpactById(Long delayImpactId) {
        DelayImpact delayImpact = delayImpactRepository.findById(delayImpactId)
                .orElseThrow(() -> new DelayImpactNotFoundException("Delay impact not found with ID: " + delayImpactId));

        return buildResponseDto(delayImpact);
    }

    @Override
    public List<DelayImpactResponseDto> getDelayImpactsByProjectId(Long projectId) {
        return delayImpactRepository.findByProjectId(projectId)
                .stream()
                .map(this::buildResponseDto)
                .toList();
    }

    private List<Long> findAffectedTaskIds(Long delayedTaskId, List<TaskDependencyResponseDto> dependencies) {
        Queue<Long> queue = new LinkedList<>();
        queue.add(delayedTaskId);

        Set<Long> affectedTaskIds = new LinkedHashSet<>();

        while (!queue.isEmpty()) {
            Long currentTaskId = queue.poll();

            for (TaskDependencyResponseDto dep : dependencies) {
                if (dep.getSourceTaskId().equals(currentTaskId)) {
                    Long dependentTaskId = dep.getDependentTaskId();
                    if (!affectedTaskIds.contains(dependentTaskId)) {
                        affectedTaskIds.add(dependentTaskId);
                        queue.add(dependentTaskId);
                    }
                }
            }
        }

        return new ArrayList<>(affectedTaskIds);
    }

    private int extractTaskSlack(Long taskId, CriticalPathResponseDto criticalPath) {
        if (criticalPath != null && criticalPath.getTaskSchedule() != null) {
            for (TaskScheduleDto schedule : criticalPath.getTaskSchedule()) {
                if (taskId.equals(schedule.getTaskId())) {
                    return schedule.getSlackDays();
                }
            }
        }
        return 0;
    }

    private int calculateScheduleImpact(Integer delayDays, boolean criticalPathAffected, int taskSlackDays) {
        if (criticalPathAffected) {
            return delayDays;
        }

        if (delayDays > taskSlackDays) {
            return delayDays - taskSlackDays;
        }

        return 0;
    }

    private String createImpactSummary(
            Integer delayDays,
            int affectedTaskCount,
            int estimatedScheduleImpactDays,
            boolean criticalPathAffected
    ) {
        if (criticalPathAffected) {
            return "The delayed task is on the critical path and affects "
                    + affectedTaskCount
                    + " downstream task(s). The project schedule may be impacted by approximately "
                    + estimatedScheduleImpactDays
                    + " day(s).";
        }

        return "The delayed task affects "
                + affectedTaskCount
                + " downstream task(s). The estimated project schedule impact is "
                + estimatedScheduleImpactDays
                + " day(s) based on current task slack data.";
    }

    private DelayImpactResponseDto buildResponseDto(DelayImpact delayImpact) {
        DelayImpactResponseDto responseDto = delayImpactMapper.toResponseDto(delayImpact);

        List<TaskDependencyResponseDto> dependencies = projectTaskClient.getDependenciesByProjectId(delayImpact.getProjectId());
        List<Long> affectedTaskIds = findAffectedTaskIds(delayImpact.getDelayedTaskId(), dependencies);

        responseDto.setAffectedTaskIds(affectedTaskIds);

        return responseDto;
    }
}