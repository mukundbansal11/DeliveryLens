import apiClient from "../api/apiClient";

import type {
  AiInsight,
  GenerateInsightRequest,
} from "../types/aiInsightTypes";

const BASE_URL = "/api/ai-insights";

export const generateAiInsight = async (
  requestDto: GenerateInsightRequest
): Promise<AiInsight> => {
  const response =
    await apiClient.post<AiInsight>(
      `${BASE_URL}/generate`,
      requestDto
    );

  return response.data;
};