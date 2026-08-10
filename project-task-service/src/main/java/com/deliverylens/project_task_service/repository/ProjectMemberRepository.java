package com.deliverylens.project_task_service.repository;

import com.deliverylens.project_task_service.entity.Project;
import com.deliverylens.project_task_service.entity.ProjectMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProjectMemberRepository extends JpaRepository<ProjectMember, Long> {

    List<ProjectMember> findByProjectId(Long projectId);

    boolean existsByProjectIdAndUserId(Long projectId, Long userId);

    void deleteByProjectId(Long projectId);

    @Query("SELECT DISTINCT pm.project FROM ProjectMember pm WHERE pm.userId = :userId")
    List<Project> findProjectsByMemberUserId(@Param("userId") Long userId);
}
