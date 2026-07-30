import { useEffect, useState } from 'react';
import { Percent, Ticket } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getVouchers, type Voucher } from '../lib/voucherApi';

function describeVoucher(voucher: Voucher) {
  if (voucher.discountType.toUpperCase() === 'PERCENT') {
    return `Giảm ${voucher.discountValue}%${
      voucher.maxDiscountAmount
        ? `, tối đa ${voucher.maxDiscountAmount.toLocaleString('vi-VN')}đ`
        : ''
    }`;
  }
  return `Giảm ${voucher.discountValue.toLocaleString('vi-VN')}đ`;
}

export function OffersPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getVouchers()
      .then((data) => { if (active) setItems(data); })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : 'Không thể tải voucher.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <section className="page content-section commerce-page">
      <div className="commerce-hero compact-hero">
        <div>
          <span className="pill"><Percent size={14} /> Ưu đãi & voucher</span>
          <h2>Voucher của tôi</h2>
          <p>Chỉ hiển thị voucher đã được cấp, còn hạn và chưa sử dụng.</p>
        </div>
        <button className="primary-button" onClick={() => navigate('/profile')}>
          Quay lại profile
        </button>
      </div>

      {loading ? (
        <div className="empty-state">Đang tải voucher...</div>
      ) : error ? (
        <div className="empty-state">{error}</div>
      ) : items.length === 0 ? (
        <div className="empty-state">Bạn không có voucher khả dụng.</div>
      ) : (
        <div className="commerce-card-grid">
          {items.map((voucher) => (
            <article key={voucher.id} className="commerce-card accent-orange">
              <div className="commerce-card-icon"><Ticket size={18} /></div>
              <div>
                <div className="commerce-card-head">
                  <strong>{voucher.code}</strong>
                </div>
                <h3>{voucher.title}</h3>
                <p>{describeVoucher(voucher)}</p>
                {voucher.minOrderValue ? (
                  <p>Đơn tối thiểu {voucher.minOrderValue.toLocaleString('vi-VN')}đ</p>
                ) : null}
                <p>Hết hạn: {new Date(voucher.expiredAt).toLocaleString('vi-VN')}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default OffersPage;
