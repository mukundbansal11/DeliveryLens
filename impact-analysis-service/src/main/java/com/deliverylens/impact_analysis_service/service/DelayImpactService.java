package com.deliverylens.impact_analysis_service.service;

import com.deliverylens.impact_analysis_service.dto.AnalyzeDelayImpactRequestDto;
import com.deliverylens.impact_analysis_service.dto.DelayImpactResponseDto;

import java.util.List;

public interface DelayImpactService {

    DelayImpactResponseDto analyzeDelayImpact(
            AnalyzeDelayImpactRequestDto requestDto
    );

    DelayImpactResponseDto getDelayImpactById(
            Long delayImpactId
    );

    List<DelayImpactResponseDto> getDelayImpactsByProjectId(
            Long projectId
    );
}