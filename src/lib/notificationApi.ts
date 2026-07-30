import { apiRequest } from './apiClient';

type ApiResponse<T> = {
  success: true;
  data: T;
};

export type NotificationItem = {
  id: number;
  title: string;
  body: string;
  type: string | null;
  referenceId: string | null;
  createdAt: string;
  isRead: boolean;
  readAt: string | null;
};

export type NotificationResult = {
  items: NotificationItem[];
  unreadCount: number;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
};

export async function getNotifications(page = 1): Promise<NotificationResult> {
  const response = await apiRequest<ApiResponse<NotificationResult>>(
    `/notifications?page=${page}&pageSize=20`
  );
  return response.data;
}

export async function setNotificationRead(
  id: number,
  isRead: boolean
): Promise<void> {
  await apiRequest(
    `/notifications/${id}/${isRead ? 'read' : 'unread'}`,
    { method: 'PATCH' }
  );
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiRequest('/notifications/read-all', { method: 'PATCH' });
}
