package com.deliverylens.ai_insight_service.service;

public interface GeminiService {

    String generateInsight(
            Integer healthScore,
            String healthStatus
    );
}