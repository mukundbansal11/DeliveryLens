package com.deliverylens.impact_analysis_service.controller;

import com.deliverylens.impact_analysis_service.dto.AssessChangeRequestDto;
import com.deliverylens.impact_analysis_service.dto.ChangeRequestDecisionDto;
import com.deliverylens.impact_analysis_service.dto.ChangeRequestResponseDto;
import com.deliverylens.impact_analysis_service.dto.CreateChangeRequestDto;
import com.deliverylens.impact_analysis_service.service.ChangeRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/change-requests")
@RequiredArgsConstructor
public class ChangeRequestController {

    private final ChangeRequestService changeRequestService;

    @PostMapping
    public ResponseEntity<ChangeRequestResponseDto> createChangeRequest(
            @Valid @RequestBody CreateChangeRequestDto requestDto
    ) {
        ChangeRequestResponseDto response =
                changeRequestService.createChangeRequest(requestDto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping("/{changeRequestId}")
    public ResponseEntity<ChangeRequestResponseDto> getChangeRequestById(
            @PathVariable Long changeRequestId
    ) {
        return ResponseEntity.ok(
                changeRequestService.getChangeRequestById(changeRequestId)
        );
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<List<ChangeRequestResponseDto>>
    getChangeRequestsByProjectId(
            @PathVariable Long projectId
    ) {
        return ResponseEntity.ok(
                changeRequestService.getChangeRequestsByProjectId(projectId)
        );
    }

    @PutMapping("/{changeRequestId}/assess")
    @PreAuthorize("hasAnyAuthority('PROJECT_MANAGER', 'TEAM_LEAD')")
    public ResponseEntity<ChangeRequestResponseDto> assessChangeRequest(
            @PathVariable Long changeRequestId,
            @Valid @RequestBody AssessChangeRequestDto requestDto
    ) {
        return ResponseEntity.ok(
                changeRequestService.assessChangeRequest(
                        changeRequestId,
                        requestDto
                )
        );
    }

    @PutMapping("/{changeRequestId}/decision")
    @PreAuthorize("hasAuthority('PROJECT_MANAGER')")
    public ResponseEntity<ChangeRequestResponseDto> decideChangeRequest(
            @PathVariable Long changeRequestId,
            @Valid @RequestBody ChangeRequestDecisionDto requestDto
    ) {
        return ResponseEntity.ok(
                changeRequestService.decideChangeRequest(
                        changeRequestId,
                        requestDto
                )
        );
    }
}