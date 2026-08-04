import apiClient from "../api/apiClient";
import type {
  CreateTaskDependencyRequest,
  TaskDependency,
} from "../types/projectTaskTypes";

const BASE_URL = "/api/task-dependencies";

export const createDependency = async (
  requestDto: CreateTaskDependencyRequest
): Promise<TaskDependency> => {
  const response = await apiClient.post<TaskDependency>(BASE_URL, requestDto);
  return response.data;
};

export const getDependenciesByProjectId = async (
  projectId: number
): Promise<TaskDependency[]> => {
  const response = await apiClient.get<TaskDependency[]>(
    `${BASE_URL}/project/${projectId}`
  );
  return response.data;
};

export const deleteDependency = async (
  dependencyId: number
): Promise<void> => {
  await apiClient.delete(`${BASE_URL}/${dependencyId}`);
};
