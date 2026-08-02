package com.deliverylens.project_task_service.dto;

import com.deliverylens.project_task_service.entity.BlockerSeverity;
import com.deliverylens.project_task_service.entity.BlockerStatus;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BlockerResponseDto {

    private Long id;

    private Long taskId;

    private String taskName;

    private Long projectId;

    private String description;

    private BlockerSeverity severity;

    private BlockerStatus status;

    private Long raisedByUserId;

    private LocalDateTime raisedAt;

    private LocalDateTime resolvedAt;

    private long ageInDays;

    private boolean aging;
}
