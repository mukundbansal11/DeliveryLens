import apiClient from "../api/apiClient";
import type {
  CreateMilestoneRequest,
  Milestone,
  UpdateMilestoneRequest,
} from "../types/projectTaskTypes";

export const createMilestone = async (
  projectId: number,
  requestDto: CreateMilestoneRequest
): Promise<Milestone> => {
  const response = await apiClient.post<Milestone>(
    `/api/projects/${projectId}/milestones`,
    requestDto
  );
  return response.data;
};

export const getMilestonesByProjectId = async (
  projectId: number
): Promise<Milestone[]> => {
  const response = await apiClient.get<Milestone[]>(
    `/api/projects/${projectId}/milestones`
  );
  return response.data;
};

export const updateMilestone = async (
  milestoneId: number,
  requestDto: UpdateMilestoneRequest
): Promise<Milestone> => {
  const response = await apiClient.put<Milestone>(
    `/api/projects/milestones/${milestoneId}`,
    requestDto
  );
  return response.data;
};

export const deleteMilestone = async (milestoneId: number): Promise<void> => {
  await apiClient.delete(`/api/projects/milestones/${milestoneId}`);
};
