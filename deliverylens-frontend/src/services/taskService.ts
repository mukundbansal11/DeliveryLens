import apiClient from "../api/apiClient";
import type { Task, TaskRequest } from "../types/projectTaskTypes";

const BASE_URL = "/api/tasks";

export const createTask = async (requestDto: TaskRequest): Promise<Task> => {
  const response = await apiClient.post<Task>(BASE_URL, requestDto);
  return response.data;
};

export const getTasksByProjectId = async (
  projectId: number
): Promise<Task[]> => {
  const response = await apiClient.get<Task[]>(
    `${BASE_URL}/project/${projectId}`
  );
  return response.data;
};

export const getTaskById = async (id: number): Promise<Task> => {
  const response = await apiClient.get<Task>(`${BASE_URL}/${id}`);
  return response.data;
};

export const updateTask = async (
  id: number,
  requestDto: TaskRequest
): Promise<Task> => {
  const response = await apiClient.put<Task>(`${BASE_URL}/${id}`, requestDto);
  return response.data;
};

export const deleteTask = async (id: number): Promise<void> => {
  await apiClient.delete(`${BASE_URL}/${id}`);
};

export const getTasksByAssigneeId = async (
  assigneeId: number
): Promise<Task[]> => {
  const response = await apiClient.get<Task[]>(
    `${BASE_URL}/assignee/${assigneeId}`
  );

  return response.data;
};
