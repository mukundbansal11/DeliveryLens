package com.deliverylens.health_risk_service.serviceimpl;

import com.deliverylens.health_risk_service.client.ProjectTaskClient;
import com.deliverylens.health_risk_service.dto.HealthRiskResponseDto;
import com.deliverylens.health_risk_service.dto.TaskResponseDto;
import com.deliverylens.health_risk_service.entity.ProjectHealth;
import com.deliverylens.health_risk_service.enums.HealthStatus;
import com.deliverylens.health_risk_service.repository.ProjectHealthRepository;
import com.deliverylens.health_risk_service.service.HealthRiskService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class HealthRiskServiceImpl implements HealthRiskService {

    private final ProjectTaskClient projectTaskClient;

    private final ProjectHealthRepository projectHealthRepository;

    @Override
    public HealthRiskResponseDto calculateHealth(
            Long projectId
    ) {

        List<TaskResponseDto> tasks =
                projectTaskClient.getTasksByProjectId(projectId);

        int healthScore = 100;

        for (TaskResponseDto task : tasks) {

            int progress = task.getProgress() != null
                    ? task.getProgress()
                    : 0;

            if (progress < 50) {
                healthScore -= 10;
            }
        }

        if (healthScore < 0) {
            healthScore = 0;
        }

        HealthStatus healthStatus;

        if (healthScore >= 80) {
            healthStatus = HealthStatus.GREEN;
        } else if (healthScore >= 50) {
            healthStatus = HealthStatus.YELLOW;
        } else {
            healthStatus = HealthStatus.RED;
        }

        ProjectHealth projectHealth =
                ProjectHealth.builder()
                        .projectId(projectId)
                        .healthScore(healthScore)
                        .healthStatus(healthStatus)
                        .calculatedAt(LocalDateTime.now())
                        .build();

        projectHealthRepository.save(projectHealth);

        return HealthRiskResponseDto.builder()
                .projectId(projectId)
                .healthScore(healthScore)
                .healthStatus(healthStatus)
                .build();
    }

    @Override
    public HealthRiskResponseDto getLatestHealth(
            Long projectId
    ) {

        ProjectHealth projectHealth =
                projectHealthRepository
                        .findTopByProjectIdOrderByCalculatedAtDesc(
                                projectId
                        )
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Health data not found for project: "
                                                + projectId
                                )
                        );

        return HealthRiskResponseDto.builder()
                .projectId(
                        projectHealth.getProjectId()
                )
                .healthScore(
                        projectHealth.getHealthScore()
                )
                .healthStatus(
                        projectHealth.getHealthStatus()
                )
                .build();
    }

    @Override
    public List<HealthRiskResponseDto> getHealthHistory(
            Long projectId
    ) {

        List<ProjectHealth> healthHistory =
                projectHealthRepository
                        .findByProjectIdOrderByCalculatedAtDesc(
                                projectId
                        );

        return healthHistory.stream()
                .map(projectHealth ->
                        HealthRiskResponseDto.builder()
                                .projectId(
                                        projectHealth.getProjectId()
                                )
                                .healthScore(
                                        projectHealth.getHealthScore()
                                )
                                .healthStatus(
                                        projectHealth.getHealthStatus()
                                )
                                .build()
                )
                .toList();
    }
}