import apiClient from "../api/apiClient";
import type { Project, ProjectRequest } from "../types/projectTaskTypes";

const BASE_URL = "/api/projects";

export const createProject = async (
  requestDto: ProjectRequest
): Promise<Project> => {
  const response = await apiClient.post<Project>(BASE_URL, requestDto);
  return response.data;
};

export const getAllProjects = async (): Promise<Project[]> => {
  const response = await apiClient.get<Project[]>(BASE_URL);
  return response.data;
};

export const getProjectById = async (id: number): Promise<Project> => {
  const response = await apiClient.get<Project>(`${BASE_URL}/${id}`);
  return response.data;
};

export const updateProject = async (
  id: number,
  requestDto: ProjectRequest
): Promise<Project> => {
  const response = await apiClient.put<Project>(
    `${BASE_URL}/${id}`,
    requestDto
  );
  return response.data;
};

export const deleteProject = async (id: number): Promise<void> => {
  await apiClient.delete(`${BASE_URL}/${id}`);
};
