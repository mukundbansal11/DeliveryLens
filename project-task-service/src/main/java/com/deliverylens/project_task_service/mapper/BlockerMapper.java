package com.deliverylens.project_task_service.mapper;

import com.deliverylens.project_task_service.dto.BlockerResponseDto;
import com.deliverylens.project_task_service.entity.Blocker;
import com.deliverylens.project_task_service.entity.BlockerStatus;
import com.deliverylens.project_task_service.util.BlockerAgingPolicy;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

public class BlockerMapper {

    public static BlockerResponseDto toResponseDto(Blocker blocker) {

        LocalDateTime ageReferencePoint =
                blocker.getStatus() == BlockerStatus.OPEN
                        ? LocalDateTime.now()
                        : blocker.getResolvedAt();

        long ageInDays = ChronoUnit.DAYS.between(
                blocker.getRaisedAt(),
                ageReferencePoint != null ? ageReferencePoint : LocalDateTime.now()
        );

        boolean aging =
                blocker.getStatus() == BlockerStatus.OPEN
                        && BlockerAgingPolicy.isAging(blocker.getSeverity(), ageInDays);

        return BlockerResponseDto.builder()
                .id(blocker.getId())
                .taskId(blocker.getTask().getId())
                .taskName(blocker.getTask().getTaskName())
                .projectId(blocker.getTask().getProject().getId())
                .description(blocker.getDescription())
                .severity(blocker.getSeverity())
                .status(blocker.getStatus())
                .raisedByUserId(blocker.getRaisedByUserId())
                .raisedAt(blocker.getRaisedAt())
                .resolvedAt(blocker.getResolvedAt())
                .ageInDays(ageInDays)
                .aging(aging)
                .build();
    }
}
