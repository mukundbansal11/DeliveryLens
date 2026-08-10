package com.deliverylens.health_risk_service.dto;

import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskResponseDto {

    private Long id;
    private String taskName;
    private String description;
    private Long projectId;
    private Long assigneeId;
    private String status; // TODO, IN_PROGRESS, BLOCKED, COMPLETED
    private String priority; // LOW, MEDIUM, HIGH, CRITICAL
    private LocalDate startDate;
    private LocalDate dueDate;
    private LocalDate completionDate;
    private Integer progressPercentage;
    private Integer progress;

    public Integer getEffectiveProgress() {
        if (progressPercentage != null) {
            return progressPercentage;
        }
        return progress != null ? progress : 0;
    }
}