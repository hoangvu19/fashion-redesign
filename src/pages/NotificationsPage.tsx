import { useEffect, useMemo, useState } from 'react';
import { Bell } from 'lucide-react';

type Notification = { id: number; title: string; body: string; read?: boolean };

const DEFAULT_NOTIFS: Notification[] = [
  { id: 1, title: 'Đơn hàng #A123 đã chuyển', body: 'Shipper đang di chuyển. Dự kiến giao trong 35 phút.', read: false },
  { id: 2, title: 'Giảm giá 20% cho đơn hàng tiếp theo', body: 'Sử dụng mã WELCOME20 trong 48 giờ.', read: false },
  { id: 3, title: 'Cửa hàng Mono Wear: thêm sản phẩm mới', body: 'Bộ sưu tập hè đã có mặt tại cửa hàng.', read: false },
];

function saveNotifs(next: Notification[]) {
  try {
    localStorage.setItem('notifications', JSON.stringify(next));
    // Notify other UI parts in same window
    window.dispatchEvent(new CustomEvent('notificationsUpdated'));
  } catch {}
}

export function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>(() => {
    try {
      const raw = localStorage.getItem('notifications');
      return raw ? JSON.parse(raw) : DEFAULT_NOTIFS;
    } catch {
      return DEFAULT_NOTIFS;
    }
  });

  useEffect(() => saveNotifs(items), [items]);

  const unreadCount = useMemo(() => items.filter((x) => !x.read).length, [items]);

  function markRead(id: number) {
    setItems((cur) => cur.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  function toggleRead(id: number) {
    setItems((cur) => cur.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  }

  function markAllRead() {
    setItems((cur) => cur.map((n) => ({ ...n, read: true })));
  }

  function clearAll() {
    setItems([]);
  }

  return (
    <section className="content-section notifications-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2><Bell size={18} /> Thông báo</h2>
          <p className="maps-hint">Các thông báo hệ thống, đơn hàng và ưu đãi.</p>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div className="maps-hint">Chưa đọc: <strong>{unreadCount}</strong></div>
          <button className="secondary-button" onClick={markAllRead}>Đánh dấu đã đọc</button>
          <button className="secondary-button" onClick={clearAll}>Xóa tất cả</button>
        </div>
      </div>

      <div className="notifications-list">
        {items.length === 0 && <div className="maps-empty">Không có thông báo.</div>}

        {items.map((n) => (
          <article key={n.id} className={`notification-card ${n.read ? '' : 'unread'}`}>
            <div className="notification-main" onClick={() => markRead(n.id)}>
              <strong>{n.title}</strong>
              <p>{n.body}</p>
            </div>
            <div className="notification-actions">
              <button className="option-chip" onClick={() => toggleRead(n.id)}>{n.read ? 'Đánh dấu chưa đọc' : 'Đánh dấu đã đọc'}</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default NotificationsPage;
