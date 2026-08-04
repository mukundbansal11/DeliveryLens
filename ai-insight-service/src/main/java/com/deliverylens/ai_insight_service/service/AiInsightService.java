package com.deliverylens.ai_insight_service.service;

import com.deliverylens.ai_insight_service.dto.AiInsightResponseDto;
import com.deliverylens.ai_insight_service.dto.GenerateInsightRequestDto;

public interface AiInsightService {

    AiInsightResponseDto generateInsight(
            GenerateInsightRequestDto requestDto
    );
}