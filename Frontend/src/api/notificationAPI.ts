import apiClient from './apiClient';

export const notificationAPI = {
  getAll: () => apiClient.get('/notifications'),

  markAllAsRead: () => apiClient.patch('/notifications/read-all'),

  markAsRead: (id: string) => apiClient.patch(`/notifications/${id}/read`),

  deleteOne: (id: string) => apiClient.delete(`/notifications/${id}`),

  deleteAll: () => apiClient.delete('/notifications/delete-all'),

  pushNotification: (data: unknown) => apiClient.post('/notifications', data),
};
