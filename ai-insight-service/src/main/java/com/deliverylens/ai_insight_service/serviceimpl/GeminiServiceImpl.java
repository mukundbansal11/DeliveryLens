package com.deliverylens.ai_insight_service.serviceimpl;

import com.deliverylens.ai_insight_service.service.GeminiService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GeminiServiceImpl implements GeminiService {

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    @Override
    public String generateInsight(
            Integer healthScore,
            String healthStatus
    ) {

        String prompt = """
                You are a project delivery assistant.

                The project health score is %d out of 100.
                The project health status is %s.

                Explain the current project health in simple,
                project-manager-friendly language.

                Give practical mitigation recommendations.

                Do not calculate or change the health score.
                Do not change the health status.
                Keep the response concise.
                """.formatted(
                healthScore,
                healthStatus
        );

        String url =
                "https://generativelanguage.googleapis.com/"
                        + "v1beta/models/gemini-2.0-flash:"
                        + "generateContent?key="
                        + geminiApiKey;

        Map<String, Object> requestBody = Map.of(
                "contents",
                List.of(
                        Map.of(
                                "parts",
                                List.of(
                                        Map.of(
                                                "text",
                                                prompt
                                        )
                                )
                        )
                )
        );

        RestClient restClient =
                RestClient.create();

        Map response =
                restClient.post()
                        .uri(url)
                        .contentType(
                                MediaType.APPLICATION_JSON
                        )
                        .body(requestBody)
                        .retrieve()
                        .body(Map.class);

        List<Map<String, Object>> candidates =
                (List<Map<String, Object>>)
                        response.get("candidates");

        Map<String, Object> content =
                (Map<String, Object>)
                        candidates.get(0)
                                .get("content");

        List<Map<String, Object>> parts =
                (List<Map<String, Object>>)
                        content.get("parts");

        return parts.get(0)
                .get("text")
                .toString();
    }
}