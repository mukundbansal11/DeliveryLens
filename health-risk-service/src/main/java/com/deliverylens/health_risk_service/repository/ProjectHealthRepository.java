package com.deliverylens.health_risk_service.repository;

import com.deliverylens.health_risk_service.entity.ProjectHealth;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectHealthRepository
        extends JpaRepository<ProjectHealth, Long> {

    List<ProjectHealth> findByProjectIdOrderByCalculatedAtDesc(
            Long projectId
    );

    Optional<ProjectHealth> findTopByProjectIdOrderByCalculatedAtDesc(
            Long projectId
    );

}