import apiClient from "../api/apiClient";

import type {
  Notification,
} from "../types/notificationTypes";

const BASE_URL = "/api/notifications";

export const getNotificationsByUserId =
  async (
    userId: number
  ): Promise<Notification[]> => {
    const response =
      await apiClient.get<Notification[]>(
        `${BASE_URL}/user/${userId}`
      );

    return response.data;
  };

export const getUnreadNotificationCount =
  async (
    userId: number
  ): Promise<number> => {
    const response =
      await apiClient.get<number>(
        `${BASE_URL}/user/${userId}/unread-count`
      );

    return response.data;
  };

export const markNotificationAsRead =
  async (
    notificationId: number
  ): Promise<Notification> => {
    const response =
      await apiClient.put<Notification>(
        `${BASE_URL}/${notificationId}/read`
      );

    return response.data;
  };