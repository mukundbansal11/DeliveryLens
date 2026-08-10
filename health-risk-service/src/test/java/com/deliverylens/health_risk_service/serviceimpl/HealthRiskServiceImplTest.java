package com.deliverylens.health_risk_service.serviceimpl;

import com.deliverylens.health_risk_service.client.ImpactAnalysisClient;
import com.deliverylens.health_risk_service.client.ProjectTaskClient;
import com.deliverylens.health_risk_service.dto.*;
import com.deliverylens.health_risk_service.entity.ProjectHealth;
import com.deliverylens.health_risk_service.enums.HealthStatus;
import com.deliverylens.health_risk_service.repository.ProjectHealthRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class HealthRiskServiceImplTest {

    @Mock
    private ProjectTaskClient projectTaskClient;

    @Mock
    private ImpactAnalysisClient impactAnalysisClient;

    @Mock
    private ProjectHealthRepository projectHealthRepository;

    @InjectMocks
    private HealthRiskServiceImpl healthRiskService;

    private Long projectId = 1L;

    @BeforeEach
    void setUp() {
        lenient().when(projectHealthRepository.save(any(ProjectHealth.class))).thenAnswer(i -> i.getArgument(0));
    }

    @Test
    void testNoRisks_ScoreRemains100_Green() {
        when(projectTaskClient.getTasksByProjectId(projectId)).thenReturn(Collections.emptyList());
        when(projectTaskClient.getBlockersByProjectId(projectId)).thenReturn(Collections.emptyList());
        when(projectTaskClient.getCriticalPath(projectId)).thenReturn(null);
        when(impactAnalysisClient.getDelayImpactsByProjectId(projectId)).thenReturn(Collections.emptyList());

        HealthRiskResponseDto response = healthRiskService.calculateHealth(projectId);

        assertEquals(100, response.getHealthScore());
        assertEquals(HealthStatus.GREEN, response.getHealthStatus());
        assertEquals(0, response.getCategoryDeductions().getTotalDeduction());
        assertTrue(response.getRiskFactors().isEmpty());
    }

    @Test
    void testOverdueTask_ReducesScore() {
        TaskResponseDto overdueTask = TaskResponseDto.builder()
                .id(10L)
                .taskName("Overdue Task")
                .status("IN_PROGRESS")
                .dueDate(LocalDate.now().minusDays(5))
                .progressPercentage(40)
                .build();

        when(projectTaskClient.getTasksByProjectId(projectId)).thenReturn(List.of(overdueTask));
        when(projectTaskClient.getBlockersByProjectId(projectId)).thenReturn(Collections.emptyList());

        HealthRiskResponseDto response = healthRiskService.calculateHealth(projectId);

        assertEquals(95, response.getHealthScore());
        assertEquals(5, response.getCategoryDeductions().getTaskScheduleDeduction());
    }

    @Test
    void testLowProgressTask_ReducesScore() {
        TaskResponseDto lowProgressTask = TaskResponseDto.builder()
                .id(11L)
                .taskName("Low Progress Task")
                .status("IN_PROGRESS")
                .startDate(LocalDate.now().minusDays(3))
                .dueDate(LocalDate.now().plusDays(5))
                .progressPercentage(10)
                .build();

        when(projectTaskClient.getTasksByProjectId(projectId)).thenReturn(List.of(lowProgressTask));

        HealthRiskResponseDto response = healthRiskService.calculateHealth(projectId);

        assertEquals(97, response.getHealthScore());
        assertEquals(3, response.getCategoryDeductions().getTaskScheduleDeduction());
    }

    @Test
    void testOpenBlocker_ReducesScore() {
        BlockerResponseDto openBlocker = BlockerResponseDto.builder()
                .id(1L)
                .taskId(10L)
                .taskName("Task 10")
                .status("OPEN")
                .severity("MEDIUM")
                .aging(false)
                .build();

        when(projectTaskClient.getBlockersByProjectId(projectId)).thenReturn(List.of(openBlocker));

        HealthRiskResponseDto response = healthRiskService.calculateHealth(projectId);

        assertEquals(95, response.getHealthScore());
        assertEquals(5, response.getCategoryDeductions().getBlockerDeduction());
    }

    @Test
    void testAgingBlocker_ReceivesAdditionalDeduction() {
        BlockerResponseDto agingBlocker = BlockerResponseDto.builder()
                .id(2L)
                .taskId(10L)
                .taskName("Task 10")
                .status("OPEN")
                .severity("MEDIUM")
                .aging(true)
                .ageInDays(12)
                .build();

        when(projectTaskClient.getBlockersByProjectId(projectId)).thenReturn(List.of(agingBlocker));

        HealthRiskResponseDto response = healthRiskService.calculateHealth(projectId);

        // 5 (base open) + 5 (aging) = 10 pts deduction
        assertEquals(90, response.getHealthScore());
        assertEquals(10, response.getCategoryDeductions().getBlockerDeduction());
        assertFalse(response.getRiskFactors().isEmpty());
    }

    @Test
    void testCriticalBlocker_ReceivesSeverityDeduction() {
        BlockerResponseDto criticalBlocker = BlockerResponseDto.builder()
                .id(3L)
                .taskId(10L)
                .taskName("Task 10")
                .status("OPEN")
                .severity("CRITICAL")
                .aging(false)
                .build();

        when(projectTaskClient.getBlockersByProjectId(projectId)).thenReturn(List.of(criticalBlocker));

        HealthRiskResponseDto response = healthRiskService.calculateHealth(projectId);

        // 5 (base open) + 5 (critical severity) = 10 pts deduction
        assertEquals(90, response.getHealthScore());
        assertEquals(10, response.getCategoryDeductions().getBlockerDeduction());
    }

    @Test
    void testCriticalPathBlockedTask_ReducesScore() {
        TaskResponseDto criticalBlockedTask = TaskResponseDto.builder()
                .id(100L)
                .taskName("Critical Task")
                .status("BLOCKED")
                .build();

        CriticalPathResponseDto cp = CriticalPathResponseDto.builder()
                .projectId(projectId)
                .criticalTaskIds(List.of(100L))
                .build();

        when(projectTaskClient.getTasksByProjectId(projectId)).thenReturn(List.of(criticalBlockedTask));
        when(projectTaskClient.getCriticalPath(projectId)).thenReturn(cp);

        HealthRiskResponseDto response = healthRiskService.calculateHealth(projectId);

        assertEquals(85, response.getHealthScore());
        assertEquals(15, response.getCategoryDeductions().getCriticalPathDeduction());

        // Verify risk factor generated
        assertTrue(response.getRiskFactors().stream().anyMatch(r -> r.getSourceCategory().equals("CRITICAL_PATH")));
    }

    @Test
    void testCriticalPathOverdueTask_ReducesScore() {
        TaskResponseDto criticalOverdueTask = TaskResponseDto.builder()
                .id(101L)
                .taskName("Critical Overdue Task")
                .status("IN_PROGRESS")
                .dueDate(LocalDate.now().minusDays(2))
                .build();

        CriticalPathResponseDto cp = CriticalPathResponseDto.builder()
                .projectId(projectId)
                .criticalTaskIds(List.of(101L))
                .build();

        when(projectTaskClient.getTasksByProjectId(projectId)).thenReturn(List.of(criticalOverdueTask));
        when(projectTaskClient.getCriticalPath(projectId)).thenReturn(cp);

        HealthRiskResponseDto response = healthRiskService.calculateHealth(projectId);

        // 5 (overdue task) + 15 (critical path threat) = 20 pts deduction -> score 80
        assertEquals(80, response.getHealthScore());
        assertEquals(15, response.getCategoryDeductions().getCriticalPathDeduction());
    }

    @Test
    void testHighImpactDelay_ReducesScore() {
        DelayImpactResponseDto delay = DelayImpactResponseDto.builder()
                .id(50L)
                .projectId(projectId)
                .delayedTaskId(20L)
                .highImpact(true)
                .estimatedScheduleImpactDays(5)
                .build();

        when(impactAnalysisClient.getDelayImpactsByProjectId(projectId)).thenReturn(List.of(delay));

        HealthRiskResponseDto response = healthRiskService.calculateHealth(projectId);

        assertEquals(95, response.getHealthScore());
        assertEquals(5, response.getCategoryDeductions().getDelayImpactDeduction());
    }

    @Test
    void testCategoryCapsRespected_AndScoreNeverBelowZero() {
        // Create 10 overdue tasks (normally 10 * 5 = 50 pts, but capped at 30 pts)
        List<TaskResponseDto> overdueTasks = List.of(
                createOverdueTask(1L), createOverdueTask(2L), createOverdueTask(3L),
                createOverdueTask(4L), createOverdueTask(5L), createOverdueTask(6L)
        );

        // Create 4 open critical aging blockers (blocker 101 on critical path task 1L)
        List<BlockerResponseDto> blockers = List.of(
                BlockerResponseDto.builder().id(101L).taskId(1L).taskName("Task 1").status("OPEN").severity("CRITICAL").aging(true).ageInDays(10).build(),
                createCriticalAgingBlocker(102L),
                createCriticalAgingBlocker(103L),
                createCriticalAgingBlocker(104L)
        );

        CriticalPathResponseDto cp = CriticalPathResponseDto.builder()
                .projectId(projectId)
                .criticalTaskIds(List.of(1L, 2L, 3L))
                .build();

        List<DelayImpactResponseDto> delays = List.of(
                createDelay(1L), createDelay(2L), createDelay(3L), createDelay(4L)
        );

        when(projectTaskClient.getTasksByProjectId(projectId)).thenReturn(overdueTasks);
        when(projectTaskClient.getBlockersByProjectId(projectId)).thenReturn(blockers);
        when(projectTaskClient.getCriticalPath(projectId)).thenReturn(cp);
        when(impactAnalysisClient.getDelayImpactsByProjectId(projectId)).thenReturn(delays);

        HealthRiskResponseDto response = healthRiskService.calculateHealth(projectId);

        assertEquals(30, response.getCategoryDeductions().getTaskScheduleDeduction());
        assertEquals(30, response.getCategoryDeductions().getBlockerDeduction());
        assertEquals(25, response.getCategoryDeductions().getCriticalPathDeduction());
        assertEquals(15, response.getCategoryDeductions().getDelayImpactDeduction());

        // Total deduction = 30 + 30 + 25 + 15 = 100 -> score = 0
        assertEquals(0, response.getHealthScore());
        assertEquals(HealthStatus.RED, response.getHealthStatus());
    }

    @Test
    void testExistingHealthHistoryWorks() {
        ProjectHealth ph = ProjectHealth.builder()
                .id(1L)
                .projectId(projectId)
                .healthScore(85)
                .healthStatus(HealthStatus.GREEN)
                .calculatedAt(LocalDateTime.now())
                .build();

        when(projectHealthRepository.findTopByProjectIdOrderByCalculatedAtDesc(projectId)).thenReturn(Optional.of(ph));
        when(projectHealthRepository.findByProjectIdOrderByCalculatedAtDesc(projectId)).thenReturn(List.of(ph));

        HealthRiskResponseDto latest = healthRiskService.getLatestHealth(projectId);
        assertEquals(85, latest.getHealthScore());

        List<HealthRiskResponseDto> history = healthRiskService.getHealthHistory(projectId);
        assertEquals(1, history.size());
        assertEquals(85, history.get(0).getHealthScore());
    }

    // Helper methods
    private TaskResponseDto createOverdueTask(Long id) {
        return TaskResponseDto.builder()
                .id(id)
                .taskName("Task " + id)
                .status("IN_PROGRESS")
                .startDate(LocalDate.now().minusDays(10))
                .dueDate(LocalDate.now().minusDays(5))
                .progressPercentage(10)
                .build();
    }

    private BlockerResponseDto createCriticalAgingBlocker(Long id) {
        return BlockerResponseDto.builder()
                .id(id)
                .taskId(id)
                .taskName("Task " + id)
                .status("OPEN")
                .severity("CRITICAL")
                .aging(true)
                .ageInDays(10)
                .build();
    }

    private DelayImpactResponseDto createDelay(Long taskId) {
        return DelayImpactResponseDto.builder()
                .id(taskId)
                .projectId(projectId)
                .delayedTaskId(taskId)
                .highImpact(true)
                .estimatedScheduleImpactDays(5)
                .analyzedAt(LocalDateTime.now())
                .build();
    }
}
