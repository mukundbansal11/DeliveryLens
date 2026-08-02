package com.deliverylens.impact_analysis_service.entity;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "delay_impacts")
@Getter
@Setter
public class DelayImpact {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long projectId;

    @Column(nullable = false)
    private Long delayedTaskId;

    @Column(nullable = false)
    private Integer delayDays;

    @Column(nullable = false)
    private Integer estimatedScheduleImpactDays;

    @Column(nullable = false)
    private Boolean criticalPathAffected;

    @Column(nullable = false)
    private Boolean highImpact;

    @Column(length = 1000)
    private String impactSummary;

    @Column(nullable = false)
    private Long analyzedByUserId;

    @Column(nullable = false)
    private LocalDateTime analyzedAt;
}