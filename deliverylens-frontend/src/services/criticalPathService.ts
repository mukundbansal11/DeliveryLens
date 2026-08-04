import apiClient from "../api/apiClient";
import type { CriticalPathResponse } from "../types/projectTaskTypes";

export const getCriticalPath = async (
  projectId: number
): Promise<CriticalPathResponse> => {
  const response = await apiClient.get<CriticalPathResponse>(
    `/api/projects/${projectId}/critical-path`
  );
  return response.data;
};
