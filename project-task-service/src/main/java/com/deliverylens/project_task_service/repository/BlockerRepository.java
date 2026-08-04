package com.deliverylens.project_task_service.repository;

import com.deliverylens.project_task_service.entity.Blocker;
import com.deliverylens.project_task_service.entity.BlockerStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BlockerRepository extends JpaRepository<Blocker, Long> {

    List<Blocker> findByTaskId(Long taskId);

    List<Blocker> findByTaskProjectId(Long projectId);

    List<Blocker> findByTaskProjectIdAndStatus(
            Long projectId,
            BlockerStatus status
    );

    boolean existsByTaskId(Long taskId);

    boolean existsByTaskIdAndStatus(
            Long taskId,
            BlockerStatus status
    );
}
