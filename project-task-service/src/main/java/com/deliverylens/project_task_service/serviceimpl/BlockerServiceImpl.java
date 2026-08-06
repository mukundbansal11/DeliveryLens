package com.deliverylens.project_task_service.serviceimpl;

import com.deliverylens.project_task_service.dto.BlockerResponseDto;
import com.deliverylens.project_task_service.dto.CreateBlockerRequestDto;
import com.deliverylens.project_task_service.entity.Blocker;
import com.deliverylens.project_task_service.entity.BlockerSeverity;
import com.deliverylens.project_task_service.entity.BlockerStatus;
import com.deliverylens.project_task_service.entity.Task;
import com.deliverylens.project_task_service.exception.BlockerNotFoundException;
import com.deliverylens.project_task_service.exception.TaskNotFoundException;
import com.deliverylens.project_task_service.mapper.BlockerMapper;
import com.deliverylens.project_task_service.repository.BlockerRepository;
import com.deliverylens.project_task_service.repository.TaskRepository;
import com.deliverylens.project_task_service.service.BlockerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import com.deliverylens.project_task_service.client.NotificationClient;
import com.deliverylens.project_task_service.dto.CreateNotificationRequestDto;

@Service
@RequiredArgsConstructor
public class BlockerServiceImpl implements BlockerService {

    private final BlockerRepository blockerRepository;

    private final TaskRepository taskRepository;
    private final NotificationClient notificationClient;

    private static final Map<BlockerSeverity, Integer> SEVERITY_RANK = Map.of(
            BlockerSeverity.CRITICAL, 0,
            BlockerSeverity.HIGH, 1,
            BlockerSeverity.MEDIUM, 2,
            BlockerSeverity.LOW, 3
    );

    @Override
    public BlockerResponseDto raiseBlocker(
            Long taskId,
            CreateBlockerRequestDto requestDto
    ) {

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() ->
                        new TaskNotFoundException(
                                "Task not found with ID: " + taskId
                        )
                );

        Blocker blocker = Blocker.builder()
                .task(task)
                .description(requestDto.getDescription())
                .severity(requestDto.getSeverity())
                .status(BlockerStatus.OPEN)
                .raisedByUserId(requestDto.getRaisedByUserId())
                .build();

        Blocker savedBlocker = blockerRepository.save(blocker);

        CreateNotificationRequestDto
                teamLeadNotification =
                new CreateNotificationRequestDto();

        teamLeadNotification.setUserId(
                task.getProject()
                        .getTeamLeadId()
        );

        teamLeadNotification.setMessage(
                "A "
                        + savedBlocker.getSeverity()
                        + " severity blocker has been reported for task: "
                        + task.getTaskName()
        );

        notificationClient.createNotification(
                teamLeadNotification
        );
        return BlockerMapper.toResponseDto(savedBlocker);
    }

    @Override
    public BlockerResponseDto resolveBlocker(Long blockerId) {

        Blocker blocker = blockerRepository.findById(blockerId)
                .orElseThrow(() ->
                        new BlockerNotFoundException(
                                "Blocker not found with ID: " + blockerId
                        )
                );

        blocker.setStatus(BlockerStatus.RESOLVED);
        blocker.setResolvedAt(LocalDateTime.now());

        Blocker updatedBlocker = blockerRepository.save(blocker);

        return BlockerMapper.toResponseDto(updatedBlocker);
    }

    @Override
    public List<BlockerResponseDto> getBlockersByTaskId(Long taskId) {

        return blockerRepository.findByTaskId(taskId)
                .stream()
                .map(BlockerMapper::toResponseDto)
                .sorted(sortedByAgeThenSeverity())
                .toList();
    }

    @Override
    public List<BlockerResponseDto> getBlockersByProjectId(Long projectId) {

        return blockerRepository.findByTaskProjectId(projectId)
                .stream()
                .map(BlockerMapper::toResponseDto)
                .sorted(sortedByAgeThenSeverity())
                .toList();
    }

    @Override
    public List<BlockerResponseDto> getAgingBlockersByProjectId(Long projectId) {

        return blockerRepository
                .findByTaskProjectIdAndStatus(projectId, BlockerStatus.OPEN)
                .stream()
                .map(BlockerMapper::toResponseDto)
                .filter(BlockerResponseDto::isAging)
                .sorted(sortedByAgeThenSeverity())
                .toList();
    }

    private Comparator<BlockerResponseDto> sortedByAgeThenSeverity() {

        return Comparator
                .comparingLong(BlockerResponseDto::getAgeInDays)
                .reversed()
                .thenComparing(dto ->
                        SEVERITY_RANK.getOrDefault(dto.getSeverity(), 4)
                );
    }

    @Override
    public void deleteBlocker(Long id) {

        Blocker blocker = blockerRepository
                .findById(id)
                .orElseThrow(() ->
                        new BlockerNotFoundException(
                                "Blocker not found with ID: " + id
                        )
                );

        blockerRepository.delete(blocker);
    }
}
