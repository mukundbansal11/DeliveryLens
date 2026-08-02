package com.deliverylens.impact_analysis_service.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "change_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChangeRequest {

    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY
    )
    private Long id;

    @Column(
            nullable = false
    )
    private Long projectId;

    @Column(
            nullable = false,
            length = 150
    )
    private String title;

    @Column(
            nullable = false,
            length = 2000
    )
    private String description;

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            nullable = false
    )
    private ChangeRequestStatus status;

    private Integer estimatedEffortHours;

    private Integer estimatedScheduleImpactDays;

    private Boolean criticalPathAffected;

    private Boolean highImpact;

    private Long submittedByUserId;

    private Long assessedByUserId;

    private Long decidedByUserId;

    private LocalDateTime decisionDate;

    @Column(
            length = 1000
    )
    private String assessmentSummary;

    @Column(
            length = 1000
    )
    private String decisionComment;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}