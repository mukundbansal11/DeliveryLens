package com.deliverylens.project_task_service.controller;

import com.deliverylens.project_task_service.dto.CreateTaskDependencyRequestDto;
import com.deliverylens.project_task_service.dto.TaskDependencyResponseDto;
import com.deliverylens.project_task_service.service.TaskDependencyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/task-dependencies")
@RequiredArgsConstructor
public class TaskDependencyController {

    private final TaskDependencyService
            taskDependencyService;

    @PostMapping
    public ResponseEntity<TaskDependencyResponseDto>
    createDependency(
            @Valid
            @RequestBody
            CreateTaskDependencyRequestDto requestDto
    ) {

        TaskDependencyResponseDto responseDto =
                taskDependencyService
                        .createDependency(
                                requestDto
                        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(responseDto);
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<
            List<TaskDependencyResponseDto>
            >
    getDependenciesByProjectId(
            @PathVariable Long projectId
    ) {

        return ResponseEntity.ok(
                taskDependencyService
                        .getDependenciesByProjectId(
                                projectId
                        )
        );
    }

    @DeleteMapping("/{dependencyId}")
    public ResponseEntity<Void>
    deleteDependency(
            @PathVariable Long dependencyId
    ) {

        taskDependencyService
                .deleteDependency(
                        dependencyId
                );

        return ResponseEntity
                .noContent()
                .build();
    }
}