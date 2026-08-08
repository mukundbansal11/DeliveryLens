package com.deliverylens.ai_insight_service.serviceimpl;

import com.deliverylens.ai_insight_service.service.GeminiService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class GeminiServiceImpl implements GeminiService {

    private final String geminiApiKey;
    private final RestClient restClient;

    // Constructor Injection to avoid Lombok @Value conflict
    public GeminiServiceImpl(@Value("${gemini.api.key}") String geminiApiKey) {
        this.geminiApiKey = geminiApiKey;
        this.restClient = RestClient.create();
    }

    @Override
    public String generateInsight(Integer healthScore, String healthStatus) {

        // 1. Safety Check for API Key
        if (geminiApiKey == null || geminiApiKey.trim().isEmpty() || geminiApiKey.contains("YOUR_GEMINI_API_KEY")) {
            throw new IllegalArgumentException("Gemini API Key is missing or invalid placeholder.");
        }

        String prompt = """
                You are a project delivery assistant.

                The project health score is %d out of 100.
                The project health status is %s.

                Explain the current project health in simple, project-manager-friendly language.
                Give practical mitigation recommendations.
                Keep the response concise.
                """.formatted(healthScore, healthStatus);

        // Updated working v1beta Gemini Endpoint
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + geminiApiKey.trim();

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)
                        ))
                )
        );

        try {
            // 2. Make API Request
            Map<?, ?> response = restClient.post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(Map.class);

            // 3. Robust Response Extraction
            if (response != null && response.containsKey("candidates")) {
                List<?> candidates = (List<?>) response.get("candidates");
                if (candidates != null && !candidates.isEmpty()) {
                    Map<?, ?> firstCandidate = (Map<?, ?>) candidates.get(0);
                    Map<?, ?> content = (Map<?, ?>) firstCandidate.get("content");
                    if (content != null && content.containsKey("parts")) {
                        List<?> parts = (List<?>) content.get("parts");
                        if (parts != null && !parts.isEmpty()) {
                            Map<?, ?> firstPart = (Map<?, ?>) parts.get(0);
                            return firstPart.get("text").toString();
                        }
                    }
                }
            }

            throw new RuntimeException("Empty or malformed payload from Gemini API.");

        } catch (Exception e) {
            System.err.println("Gemini API Call Exception Captured: " + e.getMessage());
            // Throw exception to trigger catch block in AiInsightServiceImpl
            throw new RuntimeException("AI Explanation Service temporarily unavailable.", e);
        }
    }
}