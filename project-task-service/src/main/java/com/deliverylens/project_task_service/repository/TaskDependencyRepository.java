package com.deliverylens.project_task_service.repository;

import com.deliverylens.project_task_service.entity.TaskDependency;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskDependencyRepository
        extends JpaRepository<TaskDependency, Long> {

    List<TaskDependency> findBySourceTaskProjectId(
            Long projectId
    );

    boolean existsBySourceTaskIdAndDependentTaskId(
            Long sourceTaskId,
            Long dependentTaskId
    );

    List<TaskDependency> findBySourceTaskId(
            Long sourceTaskId
    );

    List<TaskDependency> findByDependentTaskId(
            Long dependentTaskId
    );
}