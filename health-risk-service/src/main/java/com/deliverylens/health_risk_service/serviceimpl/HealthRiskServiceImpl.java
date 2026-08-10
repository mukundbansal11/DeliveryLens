package com.deliverylens.health_risk_service.serviceimpl;

import com.deliverylens.health_risk_service.client.ImpactAnalysisClient;
import com.deliverylens.health_risk_service.client.ProjectTaskClient;
import com.deliverylens.health_risk_service.dto.*;
import com.deliverylens.health_risk_service.entity.ProjectHealth;
import com.deliverylens.health_risk_service.enums.HealthStatus;
import com.deliverylens.health_risk_service.repository.ProjectHealthRepository;
import com.deliverylens.health_risk_service.service.HealthRiskService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HealthRiskServiceImpl implements HealthRiskService {

    private final ProjectTaskClient projectTaskClient;
    private final ImpactAnalysisClient impactAnalysisClient;
    private final ProjectHealthRepository projectHealthRepository;

    @Override
    public HealthRiskResponseDto calculateHealth(Long projectId) {
        // Fetch data from external microservices with fallback safety
        List<TaskResponseDto> tasks = fetchTasks(projectId);
        List<BlockerResponseDto> blockers = fetchBlockers(projectId);
        CriticalPathResponseDto criticalPath = fetchCriticalPath(projectId);
        List<DelayImpactResponseDto> delayImpacts = fetchDelayImpacts(projectId);

        // Calculate Category Deductions
        int taskScheduleDeduction = calculateTaskScheduleDeduction(tasks);
        int blockerDeduction = calculateBlockerDeduction(blockers);
        int criticalPathDeduction = calculateCriticalPathDeduction(tasks, blockers, criticalPath);
        int delayImpactDeduction = calculateDelayImpactDeduction(delayImpacts);

        int totalDeduction = taskScheduleDeduction + blockerDeduction + criticalPathDeduction + delayImpactDeduction;
        int healthScore = Math.max(0, 100 - totalDeduction);

        HealthStatus healthStatus = determineHealthStatus(healthScore);

        CategoryDeductionDto categoryDeductions = CategoryDeductionDto.builder()
                .taskScheduleDeduction(taskScheduleDeduction)
                .blockerDeduction(blockerDeduction)
                .criticalPathDeduction(criticalPathDeduction)
                .delayImpactDeduction(delayImpactDeduction)
                .totalDeduction(totalDeduction)
                .build();

        List<RiskFactorDto> riskFactors = buildRiskFactors(tasks, blockers, criticalPath, delayImpacts);

        // Persist Health History
        ProjectHealth projectHealth = ProjectHealth.builder()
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
                .categoryDeductions(categoryDeductions)
                .riskFactors(riskFactors)
                .build();
    }

    @Override
    public HealthRiskResponseDto getLatestHealth(Long projectId) {
        ProjectHealth projectHealth = projectHealthRepository
                .findTopByProjectIdOrderByCalculatedAtDesc(projectId)
                .orElse(null);

        if (projectHealth == null) {
            return calculateHealth(projectId);
        }

        List<TaskResponseDto> tasks = fetchTasks(projectId);
        List<BlockerResponseDto> blockers = fetchBlockers(projectId);
        CriticalPathResponseDto criticalPath = fetchCriticalPath(projectId);
        List<DelayImpactResponseDto> delayImpacts = fetchDelayImpacts(projectId);

        int taskScheduleDeduction = calculateTaskScheduleDeduction(tasks);
        int blockerDeduction = calculateBlockerDeduction(blockers);
        int criticalPathDeduction = calculateCriticalPathDeduction(tasks, blockers, criticalPath);
        int delayImpactDeduction = calculateDelayImpactDeduction(delayImpacts);
        int totalDeduction = taskScheduleDeduction + blockerDeduction + criticalPathDeduction + delayImpactDeduction;

        CategoryDeductionDto categoryDeductions = CategoryDeductionDto.builder()
                .taskScheduleDeduction(taskScheduleDeduction)
                .blockerDeduction(blockerDeduction)
                .criticalPathDeduction(criticalPathDeduction)
                .delayImpactDeduction(delayImpactDeduction)
                .totalDeduction(totalDeduction)
                .build();

        List<RiskFactorDto> riskFactors = buildRiskFactors(tasks, blockers, criticalPath, delayImpacts);

        return HealthRiskResponseDto.builder()
                .projectId(projectHealth.getProjectId())
                .healthScore(projectHealth.getHealthScore())
                .healthStatus(projectHealth.getHealthStatus())
                .categoryDeductions(categoryDeductions)
                .riskFactors(riskFactors)
                .build();
    }

    @Override
    public List<HealthRiskResponseDto> getHealthHistory(Long projectId) {
        List<ProjectHealth> healthHistory = projectHealthRepository
                .findByProjectIdOrderByCalculatedAtDesc(projectId);

        return healthHistory.stream()
                .map(ph -> HealthRiskResponseDto.builder()
                        .projectId(ph.getProjectId())
                        .healthScore(ph.getHealthScore())
                        .healthStatus(ph.getHealthStatus())
                        .build())
                .toList();
    }

    // --- Private Helper Methods for Deductions ---

    private int calculateTaskScheduleDeduction(List<TaskResponseDto> tasks) {
        if (tasks == null || tasks.isEmpty()) {
            return 0;
        }

        LocalDate today = LocalDate.now();
        int overdueDeduction = 0;
        int lowProgressDeduction = 0;

        for (TaskResponseDto task : tasks) {
            boolean isCompleted = "COMPLETED".equalsIgnoreCase(task.getStatus());
            if (isCompleted) {
                continue;
            }

            // Overdue check (-5 pts each, max 20 pts)
            if (task.getDueDate() != null && today.isAfter(task.getDueDate())) {
                overdueDeduction += 5;
            }

            // Low-progress check (-3 pts each, where progress < 30% and start date has passed)
            int progress = task.getEffectiveProgress();
            if (progress < 30 && task.getStartDate() != null && today.isAfter(task.getStartDate())) {
                lowProgressDeduction += 3;
            }
        }

        int cappedOverdue = Math.min(20, overdueDeduction);
        int totalCategory = cappedOverdue + lowProgressDeduction;

        return Math.min(30, totalCategory);
    }

    private int calculateBlockerDeduction(List<BlockerResponseDto> blockers) {
        if (blockers == null || blockers.isEmpty()) {
            return 0;
        }

        int blockerDeduction = 0;

        for (BlockerResponseDto blocker : blockers) {
            if ("OPEN".equalsIgnoreCase(blocker.getStatus())) {
                // Base open blocker deduction (-5 pts)
                blockerDeduction += 5;

                // Aging open blocker deduction (additional -5 pts)
                if (blocker.isAging()) {
                    blockerDeduction += 5;
                }

                // Critical severity deduction (additional -5 pts)
                if ("CRITICAL".equalsIgnoreCase(blocker.getSeverity())) {
                    blockerDeduction += 5;
                }
            }
        }

        return Math.min(30, blockerDeduction);
    }

    private int calculateCriticalPathDeduction(
            List<TaskResponseDto> tasks,
            List<BlockerResponseDto> blockers,
            CriticalPathResponseDto criticalPath
    ) {
        if (criticalPath == null || criticalPath.getCriticalTaskIds() == null || criticalPath.getCriticalTaskIds().isEmpty()) {
            return 0;
        }

        Set<Long> criticalTaskIds = new HashSet<>(criticalPath.getCriticalTaskIds());
        LocalDate today = LocalDate.now();
        int deduction = 0;

        // Rule 1: Any critical-path task that is BLOCKED or overdue (-15 pts)
        boolean criticalTaskBlockedOrOverdue = false;
        if (tasks != null) {
            for (TaskResponseDto task : tasks) {
                if (criticalTaskIds.contains(task.getId())) {
                    boolean isBlocked = "BLOCKED".equalsIgnoreCase(task.getStatus());
                    boolean isOverdue = !"COMPLETED".equalsIgnoreCase(task.getStatus()) &&
                            task.getDueDate() != null && today.isAfter(task.getDueDate());

                    if (isBlocked || isOverdue) {
                        criticalTaskBlockedOrOverdue = true;
                        break;
                    }
                }
            }
        }

        if (criticalTaskBlockedOrOverdue) {
            deduction += 15;
        }

        // Rule 2: Any critical-path task with an aging open blocker (-10 pts)
        boolean criticalTaskHasAgingBlocker = false;
        if (blockers != null) {
            for (BlockerResponseDto blocker : blockers) {
                if ("OPEN".equalsIgnoreCase(blocker.getStatus()) && blocker.isAging()) {
                    if (criticalTaskIds.contains(blocker.getTaskId())) {
                        criticalTaskHasAgingBlocker = true;
                        break;
                    }
                }
            }
        }

        if (criticalTaskHasAgingBlocker) {
            deduction += 10;
        }

        return Math.min(25, deduction);
    }

    private int calculateDelayImpactDeduction(List<DelayImpactResponseDto> delayImpacts) {
        if (delayImpacts == null || delayImpacts.isEmpty()) {
            return 0;
        }

        // Deduplicate delay impacts by delayedTaskId to prevent double-counting historical analyses
        Map<Long, DelayImpactResponseDto> latestDelaysByTask = new HashMap<>();
        for (DelayImpactResponseDto impact : delayImpacts) {
            if (impact.getDelayedTaskId() != null) {
                Long taskId = impact.getDelayedTaskId();
                if (!latestDelaysByTask.containsKey(taskId)) {
                    latestDelaysByTask.put(taskId, impact);
                } else {
                    DelayImpactResponseDto existing = latestDelaysByTask.get(taskId);
                    if (impact.getAnalyzedAt() != null && existing.getAnalyzedAt() != null &&
                            impact.getAnalyzedAt().isAfter(existing.getAnalyzedAt())) {
                        latestDelaysByTask.put(taskId, impact);
                    }
                }
            }
        }

        int delayDeduction = 0;
        for (DelayImpactResponseDto impact : latestDelaysByTask.values()) {
            boolean isHighImpact = Boolean.TRUE.equals(impact.getHighImpact()) ||
                    (impact.getEstimatedScheduleImpactDays() != null && impact.getEstimatedScheduleImpactDays() >= 3);
            if (isHighImpact) {
                delayDeduction += 5;
            }
        }

        return Math.min(15, delayDeduction);
    }

    private HealthStatus determineHealthStatus(int score) {
        if (score >= 80) {
            return HealthStatus.GREEN;
        } else if (score >= 50) {
            return HealthStatus.YELLOW;
        } else {
            return HealthStatus.RED;
        }
    }

    // --- Dynamic Risk Factor Generator ---

    private List<RiskFactorDto> buildRiskFactors(
            List<TaskResponseDto> tasks,
            List<BlockerResponseDto> blockers,
            CriticalPathResponseDto criticalPath,
            List<DelayImpactResponseDto> delayImpacts
    ) {
        List<RiskFactorDto> riskFactors = new ArrayList<>();
        Set<Long> criticalTaskIds = (criticalPath != null && criticalPath.getCriticalTaskIds() != null)
                ? new HashSet<>(criticalPath.getCriticalTaskIds())
                : Collections.emptySet();
        LocalDate today = LocalDate.now();

        // 1. Critical Path Risks (Rank Score: 100)
        if (tasks != null) {
            for (TaskResponseDto task : tasks) {
                if (criticalTaskIds.contains(task.getId())) {
                    if ("BLOCKED".equalsIgnoreCase(task.getStatus())) {
                        riskFactors.add(RiskFactorDto.builder()
                                .title("Critical Path Task Blocked")
                                .severity("CRITICAL")
                                .impactDescription("Critical path task '" + task.getTaskName() + "' is currently BLOCKED.")
                                .sourceCategory("CRITICAL_PATH")
                                .rankScore(100)
                                .build());
                    } else if (!"COMPLETED".equalsIgnoreCase(task.getStatus()) && task.getDueDate() != null && today.isAfter(task.getDueDate())) {
                        riskFactors.add(RiskFactorDto.builder()
                                .title("Critical Path Task Overdue")
                                .severity("CRITICAL")
                                .impactDescription("Critical path task '" + task.getTaskName() + "' is overdue (due: " + task.getDueDate() + ").")
                                .sourceCategory("CRITICAL_PATH")
                                .rankScore(95)
                                .build());
                    }
                }
            }
        }

        // 2. Blocker Risks (Rank Score: 80 - 90)
        if (blockers != null) {
            for (BlockerResponseDto blocker : blockers) {
                if ("OPEN".equalsIgnoreCase(blocker.getStatus())) {
                    String taskNameStr = blocker.getTaskName() != null ? blocker.getTaskName() : "ID:" + blocker.getTaskId();
                    String severity = blocker.getSeverity() != null ? blocker.getSeverity().toUpperCase() : "MEDIUM";
                    
                    String title;
                    int rankScore;
                    if ("CRITICAL".equals(severity)) {
                        title = "Critical Blocker Delaying Execution";
                        rankScore = 90;
                    } else if (blocker.isAging()) {
                        title = "Aging Blocker Exceeding SLA";
                        rankScore = 85;
                    } else {
                        title = "Active Open Blocker";
                        rankScore = 80;
                    }

                    riskFactors.add(RiskFactorDto.builder()
                            .title(title)
                            .severity("CRITICAL".equals(severity) ? "CRITICAL" : blocker.isAging() ? "HIGH" : severity)
                            .impactDescription("Open blocker (" + severity + " severity" + (blocker.isAging() ? ", aging " + blocker.getAgeInDays() + " days" : "") + ") active on task '" + taskNameStr + "'.")
                            .sourceCategory("BLOCKER")
                            .rankScore(rankScore)
                            .build());
                }
            }
        }

        // 3. High/Critical Priority Overdue Tasks (Rank Score: 70)
        if (tasks != null) {
            for (TaskResponseDto task : tasks) {
                if (!"COMPLETED".equalsIgnoreCase(task.getStatus()) && task.getDueDate() != null && today.isAfter(task.getDueDate())) {
                    if ("HIGH".equalsIgnoreCase(task.getPriority()) || "CRITICAL".equalsIgnoreCase(task.getPriority())) {
                        if (!criticalTaskIds.contains(task.getId())) { // avoid duplicate critical path entry
                            riskFactors.add(RiskFactorDto.builder()
                                    .title("High Priority Task Overdue")
                                    .severity("HIGH")
                                    .impactDescription("Task '" + task.getTaskName() + "' (" + task.getPriority() + " priority) is overdue.")
                                    .sourceCategory("TASK_SCHEDULE")
                                    .rankScore(70)
                                    .build());
                        }
                    }
                }
            }
        }

        // 4. Delay Impact Signals (Rank Score: 60)
        if (delayImpacts != null) {
            Set<Long> processedDelayTasks = new HashSet<>();
            for (DelayImpactResponseDto impact : delayImpacts) {
                if (Boolean.TRUE.equals(impact.getHighImpact()) && impact.getDelayedTaskId() != null) {
                    if (processedDelayTasks.add(impact.getDelayedTaskId())) {
                        riskFactors.add(RiskFactorDto.builder()
                                .title("Schedule Delay Impact")
                                .severity("MEDIUM")
                                .impactDescription("Delay on task ID " + impact.getDelayedTaskId() + " causes estimated " + impact.getEstimatedScheduleImpactDays() + " days schedule slip.")
                                .sourceCategory("DELAY_IMPACT")
                                .rankScore(60)
                                .build());
                    }
                }
            }
        }

        // Sort descending by rankScore
        riskFactors.sort(Comparator.comparingInt(RiskFactorDto::getRankScore).reversed());
        return riskFactors;
    }

    // --- Safe External Microservice Calls ---

    private List<TaskResponseDto> fetchTasks(Long projectId) {
        try {
            List<TaskResponseDto> res = projectTaskClient.getTasksByProjectId(projectId);
            return res != null ? res : Collections.emptyList();
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    private List<BlockerResponseDto> fetchBlockers(Long projectId) {
        try {
            List<BlockerResponseDto> res = projectTaskClient.getBlockersByProjectId(projectId);
            return res != null ? res : Collections.emptyList();
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    private CriticalPathResponseDto fetchCriticalPath(Long projectId) {
        try {
            return projectTaskClient.getCriticalPath(projectId);
        } catch (Exception e) {
            return null;
        }
    }

    private List<DelayImpactResponseDto> fetchDelayImpacts(Long projectId) {
        try {
            List<DelayImpactResponseDto> res = impactAnalysisClient.getDelayImpactsByProjectId(projectId);
            return res != null ? res : Collections.emptyList();
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }
}