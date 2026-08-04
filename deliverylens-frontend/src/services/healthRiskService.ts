import apiClient from "../api/apiClient";

import type {
  HealthRisk,
  ProjectHealthHistory,
} from "../types/healthRiskTypes.ts";


const BASE_URL = "/api/health-risks";

export const calculateHealth = async (
  projectId: number
): Promise<HealthRisk> => {
  const response =
    await apiClient.post<HealthRisk>(
      `${BASE_URL}/calculate/${projectId}`
    );

  return response.data;
};

export const getLatestHealth = async (
  projectId: number
): Promise<HealthRisk> => {
  const response =
    await apiClient.get<HealthRisk>(
      `${BASE_URL}/${projectId}`
    );

  return response.data;
};

export const getHealthHistory = async (
  projectId: number
): Promise<ProjectHealthHistory[]> => {
  const response =
    await apiClient.get<ProjectHealthHistory[]>(
      `${BASE_URL}/history/${projectId}`
    );

  return response.data;
};