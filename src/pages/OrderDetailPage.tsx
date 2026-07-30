import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getOrderDetail, type OrderDetail } from '../lib/orderApi';

export function OrderDetailPage() {
  const { orderId = '' } = useParams();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setOrder(null);
    setError(null);
    getOrderDetail(orderId)
      .then((data) => { if (active) setOrder(data); })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : 'Không thể tải đơn hàng.');
      });
    return () => { active = false; };
  }, [orderId]);

  if (error) return <section className="content-section empty-state">{error}</section>;
  if (!order) return <section className="content-section empty-state">Đang tải đơn hàng...</section>;

  return (
    <section className="page content-section order-history-page">
      <div className="profile-history-hero card-surface">
        <div>
          <p className="section-kicker">Chi tiết đơn hàng</p>
          <h1>{order.id}</h1>
          <p>Trạng thái: {order.status || 'Chưa xác định'}</p>
        </div>
        <Link className="primary-button" to="/profile/orders">Danh sách đơn</Link>
      </div>

      {order.address && (
        <div className="commerce-panel">
          <h3>Địa chỉ nhận hàng</h3>
          <p>{order.address.recipientName} · {order.address.phoneNumber}</p>
          <p>{order.address.addressDetail}, {order.address.city}</p>
        </div>
      )}

      <div className="history-list-full">
        {order.items.map((item) => (
          <article key={item.id} className="history-order-card card-surface">
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.productName || ''} className="history-order-image" />
            ) : <div className="history-order-image" />}
            <div className="history-order-body">
              <strong>{item.productName}</strong>
              <p>{item.variantLabel}</p>
              <p>Số lượng: {item.quantity}</p>
            </div>
            <div className="history-order-side">
              <strong>{item.lineTotal.toLocaleString('vi-VN')}đ</strong>
              <Link className="ghost-button" to={`/product/${item.productId}`}>
                Xem sản phẩm
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="commerce-panel">
        <h3>Tổng thanh toán</h3>
        <p>Tạm tính: {order.amounts.subtotal.toLocaleString('vi-VN')}đ</p>
        <p>Phí giao hàng: {order.amounts.shippingFee.toLocaleString('vi-VN')}đ</p>
        <p>Giảm giá: {order.amounts.discount.toLocaleString('vi-VN')}đ</p>
        <strong>Tổng: {order.amounts.total.toLocaleString('vi-VN')}đ</strong>
      </div>
    </section>
  );
}

export default OrderDetailPage;
