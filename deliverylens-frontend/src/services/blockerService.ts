import apiClient from "../api/apiClient";
import type {
  Blocker,
  CreateBlockerRequest,
} from "../types/projectTaskTypes";

export const raiseBlocker = async (
  taskId: number,
  requestDto: CreateBlockerRequest
): Promise<Blocker> => {
  const response = await apiClient.post<Blocker>(
    `/api/tasks/${taskId}/blockers`,
    requestDto
  );
  return response.data;
};

export const resolveBlocker = async (blockerId: number): Promise<Blocker> => {
  const response = await apiClient.put<Blocker>(
    `/api/blockers/${blockerId}/resolve`
  );
  return response.data;
};

export const getBlockersByTaskId = async (
  taskId: number
): Promise<Blocker[]> => {
  const response = await apiClient.get<Blocker[]>(
    `/api/tasks/${taskId}/blockers`
  );
  return response.data;
};

export const getBlockersByProjectId = async (
  projectId: number
): Promise<Blocker[]> => {
  const response = await apiClient.get<Blocker[]>(
    `/api/projects/${projectId}/blockers`
  );
  return response.data;
};

export const getAgingBlockersByProjectId = async (
  projectId: number
): Promise<Blocker[]> => {
  const response = await apiClient.get<Blocker[]>(
    `/api/projects/${projectId}/blockers/aging`
  );
  return response.data;
};


export const deleteBlocker = async (
  blockerId: number
): Promise<void> => {
  await apiClient.delete(
    `/api/blockers/${blockerId}`
  );
};