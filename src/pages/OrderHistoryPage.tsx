import { useEffect, useState } from 'react';
import { ChevronRight, Package, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  getOrders,
  type OrderListResult
} from '../lib/orderApi';

const FILTERS = [
  { label: 'Tất cả đơn', value: null },
  { label: 'Chờ xác nhận', value: 'PENDING' },
  { label: 'Đang xử lý', value: 'PROCESSING' },
  { label: 'Đang giao', value: 'SHIPPING' },
  { label: 'Đã giao', value: 'DELIVERED' },
  { label: 'Đã hủy', value: 'CANCELLED' }
] as const;

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  PROCESSING: 'Đang xử lý',
  SHIPPING: 'Đang giao',
  DELIVERED: 'Đã giao',
  CANCELLED: 'Đã hủy'
};

const EMPTY_RESULT: OrderListResult = {
  items: [],
  pagination: { page: 1, pageSize: 10, total: 0 }
};

export function OrderHistoryPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(EMPTY_RESULT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    getOrders(page, status)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch((caught) => {
        if (active) {
          setError(caught instanceof Error ? caught.message : 'Không thể tải đơn hàng.');
          setResult(EMPTY_RESULT);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [page, status]);

  const totalPages = Math.max(
    1,
    Math.ceil(result.pagination.total / result.pagination.pageSize)
  );

  return (
    <section className="page content-section order-history-page">
      <div className="profile-history-hero card-surface">
        <div>
          <div className="section-kicker"><Filter size={14} /> Lịch sử mua hàng</div>
          <h1>Toàn bộ lịch sử đơn hàng</h1>
          <p>Dữ liệu đơn hàng được tải trực tiếp từ tài khoản của bạn.</p>
        </div>
        <button className="primary-button" onClick={() => navigate('/profile')}>
          Quay lại profile
        </button>
      </div>

      <div className="history-summary-grid">
        <div className="history-summary-card">
          <span>Tổng đơn theo bộ lọc</span>
          <strong>{result.pagination.total}</strong>
        </div>
      </div>

      <div className="history-filter-row">
        {FILTERS.map((filter) => (
          <button
            key={filter.label}
            className="history-filter-chip"
            aria-pressed={status === filter.value}
            onClick={() => {
              setStatus(filter.value);
              setPage(1);
            }}
          >
            <Package size={14} />
            {filter.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="empty-state">Đang tải đơn hàng...</div>
      ) : error ? (
        <div className="empty-state">{error}</div>
      ) : result.items.length === 0 ? (
        <div className="empty-state">Không có đơn hàng phù hợp.</div>
      ) : (
        <div className="history-list-full">
          {result.items.map((order) => (
            <article key={order.id} className="history-order-card card-surface">
              {order.firstProduct.imageUrl ? (
                <img
                  src={order.firstProduct.imageUrl}
                  alt={order.firstProduct.name || ''}
                  className="history-order-image"
                />
              ) : <div className="history-order-image" />}
              <div className="history-order-body">
                <div className="history-order-title-row">
                  <strong>{order.firstProduct.name || `Đơn hàng ${order.id}`}</strong>
                  <span className="history-order-status">
                    {order.status ? STATUS_LABELS[order.status] || order.status : 'Chưa xác định'}
                  </span>
                </div>
                <p>Mã đơn: {order.id}</p>
                <p>
                  Ngày đặt: {order.createdAt
                    ? new Date(order.createdAt).toLocaleString('vi-VN')
                    : 'Chưa có'}
                </p>
                <p>{order.summary.totalQuantity} sản phẩm</p>
              </div>
              <div className="history-order-side">
                <div className="history-order-price">
                  {order.amounts.total.toLocaleString('vi-VN')}đ
                </div>
                <button
                  className="ghost-button"
                  onClick={() => navigate(`/profile/orders/${order.id}`)}
                >
                  Xem chi tiết <ChevronRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && !error && result.pagination.total > result.pagination.pageSize && (
        <div className="history-filter-row">
          <button
            className="secondary-button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Trang trước
          </button>
          <span>Trang {page}/{totalPages}</span>
          <button
            className="secondary-button"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Trang sau
          </button>
        </div>
      )}
    </section>
  );
}

export default OrderHistoryPage;
