import { useCallback, useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import {
  getNotifications,
  markAllNotificationsRead,
  setNotificationRead,
  type NotificationResult
} from '../lib/notificationApi';

const EMPTY: NotificationResult = {
  items: [],
  unreadCount: 0,
  pagination: { page: 1, pageSize: 20, total: 0 }
};

export function NotificationsPage() {
  const [result, setResult] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await getNotifications());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Không thể tải thông báo.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  return (
    <section className="content-section notifications-page">
      <div className="page-header">
        <div>
          <h2><Bell size={18} /> Thông báo</h2>
          <p>Thông báo hệ thống, đơn hàng và ưu đãi của tài khoản.</p>
        </div>
        <div>
          <span>Chưa đọc: <strong>{result.unreadCount}</strong></span>
          <button
            className="secondary-button"
            disabled={result.unreadCount === 0}
            onClick={async () => {
              try {
                await markAllNotificationsRead();
                await load();
              } catch (caught) {
                setError(caught instanceof Error ? caught.message : 'Không thể cập nhật thông báo.');
              }
            }}
          >
            Đánh dấu tất cả đã đọc
          </button>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Đang tải thông báo...</div>
      ) : error ? (
        <div className="empty-state">{error}</div>
      ) : result.items.length === 0 ? (
        <div className="empty-state">Không có thông báo.</div>
      ) : (
        <div className="notifications-list">
          {result.items.map((item) => (
            <article key={item.id} className={`notification-card ${item.isRead ? '' : 'unread'}`}>
              <div className="notification-main">
                <strong>{item.title}</strong>
                <p>{item.body}</p>
                <small>{new Date(item.createdAt).toLocaleString('vi-VN')}</small>
              </div>
              <div className="notification-actions">
                <button
                  className="option-chip"
                  onClick={async () => {
                    try {
                      await setNotificationRead(item.id, !item.isRead);
                      await load();
                    } catch (caught) {
                      setError(caught instanceof Error ? caught.message : 'Không thể cập nhật thông báo.');
                    }
                  }}
                >
                  {item.isRead ? 'Đánh dấu chưa đọc' : 'Đánh dấu đã đọc'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default NotificationsPage;
