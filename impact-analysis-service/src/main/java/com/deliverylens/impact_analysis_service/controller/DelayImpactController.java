package com.deliverylens.impact_analysis_service.controller;

import com.deliverylens.impact_analysis_service.dto.AnalyzeDelayImpactRequestDto;
import com.deliverylens.impact_analysis_service.dto.DelayImpactResponseDto;
import com.deliverylens.impact_analysis_service.service.DelayImpactService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/delay-impacts")
@RequiredArgsConstructor
@PreAuthorize("hasAnyAuthority('PROJECT_MANAGER', 'TEAM_LEAD')")
public class DelayImpactController {

    private final DelayImpactService delayImpactService;

    @PostMapping("/analyze")
    public ResponseEntity<DelayImpactResponseDto> analyzeDelayImpact(
            @Valid @RequestBody
            AnalyzeDelayImpactRequestDto requestDto
    ) {
        DelayImpactResponseDto responseDto =
                delayImpactService.analyzeDelayImpact(requestDto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(responseDto);
    }

    @GetMapping("/{delayImpactId}")
    public ResponseEntity<DelayImpactResponseDto> getDelayImpactById(
            @PathVariable Long delayImpactId
    ) {
        return ResponseEntity.ok(
                delayImpactService.getDelayImpactById(
                        delayImpactId
                )
        );
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<List<DelayImpactResponseDto>>
    getDelayImpactsByProjectId(
            @PathVariable Long projectId
    ) {
        return ResponseEntity.ok(
                delayImpactService.getDelayImpactsByProjectId(
                        projectId
                )
        );
    }
}