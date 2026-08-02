package com.deliverylens.project_task_service.repository;

import com.deliverylens.project_task_service.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<Project, Long> {
}