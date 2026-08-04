import apiClient from "../api/apiClient";
import type {
  AnalyzeDelayImpactRequest,
  DelayImpact,
} from "../types/impactAnalysisTypes";

const BASE_URL = "/api/delay-impacts";

export const analyzeDelayImpact = async (
  requestDto: AnalyzeDelayImpactRequest
): Promise<DelayImpact> => {
  const response = await apiClient.post<DelayImpact>(
    `${BASE_URL}/analyze`,
    requestDto
  );
  return response.data;
};

export const getDelayImpactsByProjectId = async (
  projectId: number
): Promise<DelayImpact[]> => {
  const response = await apiClient.get<DelayImpact[]>(
    `${BASE_URL}/project/${projectId}`
  );
  return response.data;
};
