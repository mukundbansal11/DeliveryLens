import apiClient from "../api/apiClient";
import type { User } from "../types/userTypes";

const BASE_URL = "/api/auth/users";

export const getAllUsers = async (): Promise<User[]> => {
  const response = await apiClient.get<User[]>(BASE_URL);
  return response.data;
};