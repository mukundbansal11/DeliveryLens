package com.deliverylens.health_risk_service.client;

import com.deliverylens.health_risk_service.dto.BlockerResponseDto;
import com.deliverylens.health_risk_service.dto.CriticalPathResponseDto;
import com.deliverylens.health_risk_service.dto.TaskResponseDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(
        name = "project-task-service"
)
public interface ProjectTaskClient {

    @GetMapping("/api/tasks/project/{projectId}")
    List<TaskResponseDto> getTasksByProjectId(
            @PathVariable Long projectId
    );

    @GetMapping("/api/projects/{projectId}/blockers")
    List<BlockerResponseDto> getBlockersByProjectId(
            @PathVariable Long projectId
    );

    @GetMapping("/api/projects/{projectId}/critical-path")
    CriticalPathResponseDto getCriticalPath(
            @PathVariable Long projectId
    );
}