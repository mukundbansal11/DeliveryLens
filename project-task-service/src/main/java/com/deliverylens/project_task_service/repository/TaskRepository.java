package com.deliverylens.project_task_service.repository;

import com.deliverylens.project_task_service.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByProjectId(Long projectId);

    List<Task> findByAssigneeId(Long assigneeId);

    boolean existsByProjectIdAndAssigneeId(Long projectId, Long assigneeId);
}