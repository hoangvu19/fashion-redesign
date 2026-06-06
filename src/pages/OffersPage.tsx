import { ChevronRight, Percent, Sparkles, Ticket, Truck, Home, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

const offers = [
  { title: 'WELCOME10', desc: 'Giảm 10% cho đơn đầu tiên', tag: 'Mới' },
  { title: 'FREESHIP499', desc: 'Miễn phí vận chuyển đơn từ 499k', tag: 'Hot' },
  { title: 'WEEKEND', desc: 'Ưu đãi riêng cuối tuần cho thành viên', tag: 'VIP' },
];

export function OffersPage() {
  const navigate = useNavigate();

  return (
    <section className="page content-section commerce-page">
      <div className="commerce-hero compact-hero">
        <div>
          <span className="pill"><Percent size={14} /> Ưu đãi & voucher</span>
          <h2>Trung tâm ưu đãi</h2>
          <p>Voucher, freeship, khuyến mãi và deal riêng được gom thành một nơi rõ ràng, dễ dùng.</p>
        </div>
        <button className="primary-button" onClick={() => navigate('/profile')}>Quay lại profile</button>
      </div>

      <div className="page-nav-row">
        <Link to="/profile" className="page-nav-chip"><Home size={14} /> Hồ sơ</Link>
        <Link to="/utilities" className="page-nav-chip"><ChevronRight size={14} /> Tiện ích</Link>
        <Link to="/favorites" className="page-nav-chip"><Heart size={14} /> Yêu thích</Link>
      </div>

      <div className="commerce-card-grid">
        {offers.map((offer) => (
          <article key={offer.title} className="commerce-card accent-orange">
            <div className="commerce-card-icon"><Ticket size={18} /></div>
            <div>
              <div className="commerce-card-head">
                <strong>{offer.title}</strong>
                <span className="commerce-tag">{offer.tag}</span>
              </div>
              <p>{offer.desc}</p>
            </div>
            <button className="mini-link">Lưu voucher <ChevronRight size={14} /></button>
          </article>
        ))}
      </div>

      <div className="commerce-panel">
        <div className="section-head compact">
          <div>
            <p className="eyebrow">Gợi ý nổi bật</p>
            <h3>Ưu đãi thường thấy</h3>
          </div>
          <Sparkles size={18} />
        </div>
        <div className="benefit-grid">
          <div className="benefit-item"><Truck size={16} /> Freeship 499k</div>
          <div className="benefit-item"><Percent size={16} /> Voucher combo</div>
          <div className="benefit-item"><Sparkles size={16} /> Deal thành viên</div>
        </div>
      </div>
    </section>
  );
}

export default OffersPage;
