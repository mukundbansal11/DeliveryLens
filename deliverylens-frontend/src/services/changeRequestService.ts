import apiClient from "../api/apiClient";
import type {
  AssessChangeRequestRequest,
  ChangeRequest,
  ChangeRequestDecisionRequest,
  CreateChangeRequestRequest,
} from "../types/impactAnalysisTypes";

const BASE_URL = "/api/change-requests";

export const createChangeRequest = async (
  requestDto: CreateChangeRequestRequest
): Promise<ChangeRequest> => {
  const response = await apiClient.post<ChangeRequest>(BASE_URL, requestDto);
  return response.data;
};

export const getChangeRequestsByProjectId = async (
  projectId: number
): Promise<ChangeRequest[]> => {
  const response = await apiClient.get<ChangeRequest[]>(
    `${BASE_URL}/project/${projectId}`
  );
  return response.data;
};

export const assessChangeRequest = async (
  changeRequestId: number,
  requestDto: AssessChangeRequestRequest
): Promise<ChangeRequest> => {
  const response = await apiClient.put<ChangeRequest>(
    `${BASE_URL}/${changeRequestId}/assess`,
    requestDto
  );
  return response.data;
};

export const decideChangeRequest = async (
  changeRequestId: number,
  requestDto: ChangeRequestDecisionRequest
): Promise<ChangeRequest> => {
  const response = await apiClient.put<ChangeRequest>(
    `${BASE_URL}/${changeRequestId}/decision`,
    requestDto
  );
  return response.data;
};
