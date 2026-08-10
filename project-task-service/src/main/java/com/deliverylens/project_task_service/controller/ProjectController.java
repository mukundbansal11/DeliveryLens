package com.deliverylens.project_task_service.controller;

import com.deliverylens.project_task_service.dto.CriticalPathResponseDto;
import com.deliverylens.project_task_service.dto.ProjectRequestDto;
import com.deliverylens.project_task_service.dto.ProjectResponseDto;
import com.deliverylens.project_task_service.service.CriticalPathService;
import com.deliverylens.project_task_service.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    private final CriticalPathService criticalPathService;

    @GetMapping("/{projectId}/critical-path")
    @PreAuthorize("hasAnyAuthority('PROJECT_MANAGER', 'TEAM_LEAD')")
    public ResponseEntity<CriticalPathResponseDto> getCriticalPath(
            @PathVariable Long projectId
    ) {

        return ResponseEntity.ok(
                criticalPathService.calculateCriticalPath(projectId)
        );
    }

    @PostMapping
    @PreAuthorize("hasAuthority('PROJECT_MANAGER')")
    public ResponseEntity<ProjectResponseDto> createProject(
            @Valid @RequestBody ProjectRequestDto requestDto
    ) {

        ProjectResponseDto responseDto =
                projectService.createProject(requestDto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(responseDto);
    }

    @GetMapping
    public ResponseEntity<List<ProjectResponseDto>>
    getAllProjects() {

        return ResponseEntity.ok(
                projectService.getAllProjects()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectResponseDto>
    getProjectById(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                projectService.getProjectById(id)
        );
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('PROJECT_MANAGER')")
    public ResponseEntity<ProjectResponseDto>
    updateProject(
            @PathVariable Long id,
            @Valid @RequestBody
            ProjectRequestDto requestDto
    ) {

        return ResponseEntity.ok(
                projectService.updateProject(
                        id,
                        requestDto
                )
        );
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('PROJECT_MANAGER')")
    public ResponseEntity<Void>
    deleteProject(
            @PathVariable Long id
    ) {

        projectService.deleteProject(id);

        return ResponseEntity.noContent()
                .build();
    }
}