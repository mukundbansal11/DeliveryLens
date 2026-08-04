package com.deliverylens.impact_analysis_service.client;

import com.deliverylens.impact_analysis_service.dto.client.CriticalPathResponseDto;
import com.deliverylens.impact_analysis_service.dto.client.ProjectTaskResponseDto;
import com.deliverylens.impact_analysis_service.dto.client.TaskDependencyResponseDto;
import com.deliverylens.impact_analysis_service.dto.client.ProjectResponseDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;


@FeignClient(
        name = "project-task-service",
        url = "http://localhost:8082"
)
public interface ProjectTaskClient {

    @GetMapping("/api/tasks/{taskId}")
    ProjectTaskResponseDto getTaskById(
            @PathVariable("taskId") Long taskId
    );

    @GetMapping("/api/tasks/project/{projectId}")
    List<ProjectTaskResponseDto> getTasksByProjectId(
            @PathVariable("projectId") Long projectId
    );

    @GetMapping(
            "/api/task-dependencies/project/{projectId}"
    )
    List<TaskDependencyResponseDto>
    getDependenciesByProjectId(
            @PathVariable("projectId") Long projectId
    );

    @GetMapping(
            "/api/projects/{projectId}/critical-path"
    )
    CriticalPathResponseDto getCriticalPath(
            @PathVariable("projectId") Long projectId
    );

    @GetMapping("/api/projects/{projectId}")
    ProjectResponseDto getProjectById(
            @PathVariable("projectId") Long projectId
    );


}