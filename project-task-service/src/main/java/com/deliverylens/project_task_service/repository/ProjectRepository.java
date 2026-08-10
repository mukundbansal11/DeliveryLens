package com.deliverylens.project_task_service.repository;

import com.deliverylens.project_task_service.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    List<Project> findByProjectManagerId(Long projectManagerId);

    List<Project> findByTeamLeadId(Long teamLeadId);

    @Query("SELECT DISTINCT t.project FROM Task t WHERE t.assigneeId = :assigneeId")
    List<Project> findProjectsByAssigneeId(@Param("assigneeId") Long assigneeId);
}