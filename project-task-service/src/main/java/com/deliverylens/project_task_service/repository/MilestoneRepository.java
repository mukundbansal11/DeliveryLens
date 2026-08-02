package com.deliverylens.project_task_service.repository;

import com.deliverylens.project_task_service.entity.Milestone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MilestoneRepository
        extends JpaRepository<Milestone, Long> {

    List<Milestone> findByProjectId(Long projectId);
}