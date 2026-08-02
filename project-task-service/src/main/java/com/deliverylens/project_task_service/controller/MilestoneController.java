package com.deliverylens.project_task_service.controller;

import com.deliverylens.project_task_service.dto.CreateMilestoneRequestDto;
import com.deliverylens.project_task_service.dto.MilestoneResponseDto;
import com.deliverylens.project_task_service.dto.UpdateMilestoneRequestDto;
import com.deliverylens.project_task_service.service.MilestoneService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class MilestoneController {

    private final MilestoneService milestoneService;

    @PostMapping("/{projectId}/milestones")
    public ResponseEntity<MilestoneResponseDto>
    createMilestone(
            @PathVariable Long projectId,
            @Valid @RequestBody
            CreateMilestoneRequestDto requestDto
    ) {

        MilestoneResponseDto responseDto =
                milestoneService.createMilestone(
                        projectId,
                        requestDto
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(responseDto);
    }

    @GetMapping("/{projectId}/milestones")
    public ResponseEntity<List<MilestoneResponseDto>>
    getMilestonesByProjectId(
            @PathVariable Long projectId
    ) {

        return ResponseEntity.ok(
                milestoneService
                        .getMilestonesByProjectId(
                                projectId
                        )
        );
    }

    @GetMapping("/milestones/{milestoneId}")
    public ResponseEntity<MilestoneResponseDto>
    getMilestoneById(
            @PathVariable Long milestoneId
    ) {

        return ResponseEntity.ok(
                milestoneService
                        .getMilestoneById(
                                milestoneId
                        )
        );
    }

    @PutMapping("/milestones/{milestoneId}")
    public ResponseEntity<MilestoneResponseDto>
    updateMilestone(
            @PathVariable Long milestoneId,
            @Valid @RequestBody
            UpdateMilestoneRequestDto requestDto
    ) {

        return ResponseEntity.ok(
                milestoneService
                        .updateMilestone(
                                milestoneId,
                                requestDto
                        )
        );
    }

    @DeleteMapping("/milestones/{milestoneId}")
    public ResponseEntity<Void>
    deleteMilestone(
            @PathVariable Long milestoneId
    ) {

        milestoneService
                .deleteMilestone(
                        milestoneId
                );

        return ResponseEntity
                .noContent()
                .build();
    }
}