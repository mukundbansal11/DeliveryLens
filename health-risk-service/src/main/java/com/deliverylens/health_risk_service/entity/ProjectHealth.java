package com.deliverylens.health_risk_service.entity;

import com.deliverylens.health_risk_service.enums.HealthStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "project_health")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectHealth {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long projectId;

    private Integer healthScore;

    @Enumerated(EnumType.STRING)
    private HealthStatus healthStatus;

    private LocalDateTime calculatedAt;
}