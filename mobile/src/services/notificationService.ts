import { apiClient } from './apiClient';

export class NotificationService {
  async getNotifications(page: number, limit: number) {
    const response = await apiClient.get('/notifications', {
      params: { page, limit }
    });
    return response.data;
  }

  async markAsRead(notificationId: string) {
    const response = await apiClient.patch(`/notifications/${notificationId}/read`);
    return response.data;
  }
}

export const notificationService = new NotificationService();