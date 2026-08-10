package com.deliverylens.project_task_service.controller;

import com.deliverylens.project_task_service.dto.BlockerResponseDto;
import com.deliverylens.project_task_service.dto.CreateBlockerRequestDto;
import com.deliverylens.project_task_service.service.BlockerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class BlockerController {

    private final BlockerService blockerService;

    @PostMapping("/api/tasks/{taskId}/blockers")
    public ResponseEntity<BlockerResponseDto> raiseBlocker(
            @PathVariable Long taskId,
            @Valid @RequestBody CreateBlockerRequestDto requestDto
    ) {

        BlockerResponseDto responseDto =
                blockerService.raiseBlocker(taskId, requestDto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(responseDto);
    }

    @PutMapping("/api/blockers/{blockerId}/resolve")
    public ResponseEntity<BlockerResponseDto> resolveBlocker(
            @PathVariable Long blockerId
    ) {

        return ResponseEntity.ok(
                blockerService.resolveBlocker(blockerId)
        );
    }

    @GetMapping("/api/tasks/{taskId}/blockers")
    public ResponseEntity<List<BlockerResponseDto>> getBlockersByTaskId(
            @PathVariable Long taskId
    ) {

        return ResponseEntity.ok(
                blockerService.getBlockersByTaskId(taskId)
        );
    }

    @GetMapping({"/api/projects/{projectId}/blockers", "/api/blockers/project/{projectId}"})
    public ResponseEntity<List<BlockerResponseDto>> getBlockersByProjectId(
            @PathVariable Long projectId
    ) {

        return ResponseEntity.ok(
                blockerService.getBlockersByProjectId(projectId)
        );
    }

    @GetMapping("/api/projects/{projectId}/blockers/aging")
    public ResponseEntity<List<BlockerResponseDto>> getAgingBlockersByProjectId(
            @PathVariable Long projectId
    ) {

        return ResponseEntity.ok(
                blockerService.getAgingBlockersByProjectId(projectId)
        );
    }

    @DeleteMapping("/api/blockers/{id}")
    public ResponseEntity<Void> deleteBlocker(
            @PathVariable Long id
    ) {
        blockerService.deleteBlocker(id);

        return ResponseEntity
                .noContent()
                .build();
    }
}
