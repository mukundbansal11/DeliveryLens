package com.deliverylens.impact_analysis_service.repository;

import com.deliverylens.impact_analysis_service.entity.ChangeRequest;
import com.deliverylens.impact_analysis_service.entity.ChangeRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChangeRequestRepository
        extends JpaRepository<ChangeRequest, Long> {

    List<ChangeRequest> findByProjectId(
            Long projectId
    );

    List<ChangeRequest> findByProjectIdAndStatus(
            Long projectId,
            ChangeRequestStatus status
    );
}