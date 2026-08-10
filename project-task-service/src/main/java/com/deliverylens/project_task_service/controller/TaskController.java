package com.deliverylens.project_task_service.controller;

import com.deliverylens.project_task_service.dto.TaskRequestDto;
import com.deliverylens.project_task_service.dto.TaskResponseDto;
import com.deliverylens.project_task_service.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @PostMapping
    @PreAuthorize("hasAnyAuthority('PROJECT_MANAGER', 'TEAM_LEAD')")
    public ResponseEntity<TaskResponseDto> createTask(
            @Valid @RequestBody TaskRequestDto requestDto
    ) {

        TaskResponseDto responseDto =
                taskService.createTask(requestDto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(responseDto);
    }

    @GetMapping
    public ResponseEntity<List<TaskResponseDto>>
    getAllTasks() {

        return ResponseEntity.ok(
                taskService.getAllTasks()
        );
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<List<TaskResponseDto>>
    getTasksByProjectId(
            @PathVariable Long projectId
    ) {

        return ResponseEntity.ok(
                taskService.getTasksByProjectId(projectId)
        );
    }

    @GetMapping("/assignee/{assigneeId}")
    public ResponseEntity<List<TaskResponseDto>>
    getTasksByAssigneeId(
            @PathVariable Long assigneeId
    ) {

        return ResponseEntity.ok(
                taskService.getTasksByAssigneeId(assigneeId)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskResponseDto>
    getTaskById(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                taskService.getTaskById(id)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskResponseDto>
    updateTask(
            @PathVariable Long id,
            @Valid @RequestBody
            TaskRequestDto requestDto
    ) {

        return ResponseEntity.ok(
                taskService.updateTask(
                        id,
                        requestDto
                )
        );
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('PROJECT_MANAGER', 'TEAM_LEAD')")
    public ResponseEntity<Void>
    deleteTask(
            @PathVariable Long id
    ) {

        taskService.deleteTask(id);

        return ResponseEntity
                .noContent()
                .build();
    }
}