package com.deliverylens.impact_analysis_service.repository;

import com.deliverylens.impact_analysis_service.entity.DelayImpact;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DelayImpactRepository
        extends JpaRepository<DelayImpact, Long> {

    List<DelayImpact> findByProjectId(Long projectId);
}