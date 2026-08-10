package com.deliverylens.health_risk_service.dto;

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
    private String severity; // LOW, MEDIUM, HIGH, CRITICAL
    private String status; // OPEN, RESOLVED
    private Long raisedByUserId;
    private LocalDateTime raisedAt;
    private LocalDateTime resolvedAt;
    private long ageInDays;
    private boolean aging;
}
