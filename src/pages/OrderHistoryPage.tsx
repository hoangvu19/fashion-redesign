import { ChevronRight, Package, Truck, BadgeCheck, Wallet, Clock3, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { defaultProfileOrders, type ProfileOrderStatus } from '../data/profileMock';

const FILTERS: Array<{ label: string; key: ProfileOrderStatus | 'Tất cả'; icon: typeof Package }> = [
  { label: 'Tất cả đơn', key: 'Tất cả', icon: Package },
  { label: 'Chờ xác nhận', key: 'Chờ xác nhận', icon: Wallet },
  { label: 'Chờ lấy hàng', key: 'Chờ lấy hàng', icon: Package },
  { label: 'Đang giao', key: 'Đang giao', icon: Truck },
  { label: 'Đã giao', key: 'Đã giao', icon: BadgeCheck },
];

function getStatusClass(status: ProfileOrderStatus) {
  switch (status) {
    case 'Chờ xác nhận': return 'wait';
    case 'Chờ lấy hàng': return 'pickup';
    case 'Đang giao': return 'shipping';
    case 'Đã giao': return 'done';
  }
}

export function OrderHistoryPage() {
  const navigate = useNavigate();

  return (
    <section className="page content-section order-history-page">
      <div className="profile-history-hero card-surface">
        <div>
          <div className="section-kicker"><Filter size={14} /> Lịch sử mua hàng</div>
          <h1>Toàn bộ lịch sử đơn hàng</h1>
          <p>Theo dõi từng đơn đã đặt, trạng thái giao hàng và tổng chi tiêu trong một trang riêng.</p>
        </div>
        <button className="primary-button" onClick={() => navigate('/profile')}>Quay lại profile</button>
      </div>

      <div className="history-summary-grid">
        <div className="history-summary-card">
          <span>Tổng đơn</span>
          <strong>{defaultProfileOrders.length}</strong>
        </div>
        <div className="history-summary-card accent">
          <span>Đang giao</span>
          <strong>{defaultProfileOrders.filter((o) => o.status === 'Đang giao').length}</strong>
        </div>
        <div className="history-summary-card">
          <span>Đã giao</span>
          <strong>{defaultProfileOrders.filter((o) => o.status === 'Đã giao').length}</strong>
        </div>
      </div>

      <div className="history-filter-row">
        {FILTERS.map((filter) => {
          const Icon = filter.icon;
          return (
            <button key={filter.key} className="history-filter-chip">
              <Icon size={14} />
              {filter.label}
            </button>
          );
        })}
      </div>

      <div className="history-list-full">
        {defaultProfileOrders.map((order) => {
          const statusClass = getStatusClass(order.status);
          return (
            <article key={order.id} className="history-order-card card-surface">
              <img src={order.image} alt={order.title} className="history-order-image" />
              <div className="history-order-body">
                <div className="history-order-title-row">
                  <strong>{order.title}</strong>
                  <span className={`history-order-status ${statusClass}`}>{order.status}</span>
                </div>
                <p>Mã đơn: {order.id}</p>
                <p>Ngày đặt: {order.date}</p>
                <div className="history-order-meta"><Clock3 size={14} /> Theo dõi tiến trình giao hàng tại đây</div>
              </div>
              <div className="history-order-side">
                <div className="history-order-price">{order.total.toLocaleString('vi-VN')}đ</div>
                <button className="ghost-button">Xem chi tiết <ChevronRight size={14} /></button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default OrderHistoryPage;
