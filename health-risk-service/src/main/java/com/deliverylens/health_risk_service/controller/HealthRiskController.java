package com.deliverylens.health_risk_service.controller;

import com.deliverylens.health_risk_service.dto.HealthRiskResponseDto;
import com.deliverylens.health_risk_service.service.HealthRiskService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/health-risks")
@RequiredArgsConstructor
@PreAuthorize("hasAnyAuthority('PROJECT_MANAGER', 'TEAM_LEAD')")
public class HealthRiskController {

    private final HealthRiskService healthRiskService;

    @PostMapping("/calculate/{projectId}")
    public ResponseEntity<HealthRiskResponseDto> calculateHealth(
            @PathVariable Long projectId
    ) {

        return ResponseEntity.ok(
                healthRiskService.calculateHealth(projectId)
        );
    }
    @GetMapping("/{projectId}")
    public ResponseEntity<HealthRiskResponseDto> getLatestHealth(
            @PathVariable Long projectId
    ) {

        return ResponseEntity.ok(
                healthRiskService.getLatestHealth(
                        projectId
                )
        );
    }

    @GetMapping("/history/{projectId}")
    public ResponseEntity<List<HealthRiskResponseDto>> getHealthHistory(
            @PathVariable Long projectId
    ) {

        return ResponseEntity.ok(
                healthRiskService.getHealthHistory(projectId)
        );
    }
}