package com.deliverylens.ai_insight_service.serviceimpl;

import com.deliverylens.ai_insight_service.client.HealthRiskClient;
import com.deliverylens.ai_insight_service.dto.AiInsightResponseDto;
import com.deliverylens.ai_insight_service.dto.GenerateInsightRequestDto;
import com.deliverylens.ai_insight_service.dto.HealthRiskResponseDto;
import com.deliverylens.ai_insight_service.service.AiInsightService;
import com.deliverylens.ai_insight_service.service.GeminiService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AiInsightServiceImpl implements AiInsightService {

    private final HealthRiskClient healthRiskClient;

    private final GeminiService geminiService;

    @Override
    public AiInsightResponseDto generateInsight(
            GenerateInsightRequestDto requestDto
    ) {

        Long projectId = requestDto.getProjectId();

        HealthRiskResponseDto healthData =
                healthRiskClient.getHealthByProjectId(
                        projectId
                );

        try {

            String aiInsight =
                    geminiService.generateInsight(
                            healthData.getHealthScore(),
                            healthData.getHealthStatus()
                    );

            return AiInsightResponseDto.builder()
                    .projectId(projectId)
                    .healthScore(
                            healthData.getHealthScore()
                    )
                    .healthStatus(
                            healthData.getHealthStatus()
                    )
                    .explanation(aiInsight)
                    .recommendation(
                            "Please review the AI insight and take appropriate action."
                    )
                    .fallbackUsed(false)
                    .build();

        } catch (Exception exception) {

            return AiInsightResponseDto.builder()
                    .projectId(projectId)
                    .healthScore(
                            healthData.getHealthScore()
                    )
                    .healthStatus(
                            healthData.getHealthStatus()
                    )
                    .explanation(
                            getFallbackExplanation(
                                    healthData.getHealthStatus()
                            )
                    )
                    .recommendation(
                            getFallbackRecommendation(
                                    healthData.getHealthStatus()
                            )
                    )
                    .fallbackUsed(true)
                    .build();
        }
    }

    private String getFallbackExplanation(
            String healthStatus
    ) {

        if ("GREEN".equalsIgnoreCase(
                healthStatus
        )) {

            return "The project is currently in a healthy state based on the calculated health score.";
        }

        if ("YELLOW".equalsIgnoreCase(
                healthStatus
        )) {

            return "The project requires attention because the calculated health score indicates moderate delivery risk.";
        }

        return "The project is at high delivery risk based on the calculated health score.";
    }

    private String getFallbackRecommendation(
            String healthStatus
    ) {

        if ("GREEN".equalsIgnoreCase(
                healthStatus
        )) {

            return "Continue monitoring project progress and address new risks early.";
        }

        if ("YELLOW".equalsIgnoreCase(
                healthStatus
        )) {

            return "Review delayed or low-progress tasks and take corrective action.";
        }

        return "Prioritize critical delivery issues, review affected tasks, and create an immediate recovery plan.";
    }
}