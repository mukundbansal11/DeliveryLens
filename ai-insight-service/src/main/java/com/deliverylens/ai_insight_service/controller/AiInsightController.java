package com.deliverylens.ai_insight_service.controller;

import com.deliverylens.ai_insight_service.dto.AiInsightResponseDto;
import com.deliverylens.ai_insight_service.dto.GenerateInsightRequestDto;
import com.deliverylens.ai_insight_service.service.AiInsightService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai-insights")
@RequiredArgsConstructor
@PreAuthorize("hasAnyAuthority('PROJECT_MANAGER', 'TEAM_LEAD')")
public class AiInsightController {

    private final AiInsightService aiInsightService;

    @PostMapping("/generate")
    public ResponseEntity<AiInsightResponseDto> generateInsight(
            @Valid @RequestBody
            GenerateInsightRequestDto requestDto
    ) {

        return ResponseEntity.ok(
                aiInsightService.generateInsight(
                        requestDto
                )
        );
    }
}