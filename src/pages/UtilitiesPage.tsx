import { Bell, CalendarDays, ChevronRight, Heart, Home, MapPin, Route, ShieldCheck, Smartphone, Star, ThermometerSun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

const utilities = [
  { title: 'Theo dõi đơn', desc: 'Xem trạng thái đơn và dòng thời gian giao hàng', icon: Route, href: '/profile' },
  { title: 'Thông báo', desc: 'Quản lý thông báo ưu đãi và cập nhật đơn', icon: Bell, href: '/notifications' },
  { title: 'Bản đồ shop', desc: 'Tìm cửa hàng gần nhất với Google Maps', icon: MapPin, href: '/maps' },
  { title: 'Thời tiết', desc: 'Xem gợi ý mặc đồ theo thời tiết', icon: ThermometerSun, href: '/weather' },
  { title: 'Bảo mật tài khoản', desc: 'Đổi mật khẩu và cập nhật thông tin cá nhân', icon: ShieldCheck, href: '/profile' },
  { title: 'Lịch hẹn mua sắm', desc: 'Gợi ý khung giờ deal và khuyến mãi', icon: CalendarDays, href: '/profile' },
];

export function UtilitiesPage() {
  const navigate = useNavigate();

  return (
    <section className="page content-section commerce-page">
      <div className="commerce-hero compact-hero">
        <div>
          <span className="pill"><Smartphone size={14} /> Tiện ích tài khoản</span>
          <h2>Trung tâm tiện ích</h2>
          <p>Tập hợp các tiện ích thường dùng: theo dõi đơn, bản đồ shop, thông báo, thời tiết và bảo mật.</p>
        </div>
        <button className="primary-button" onClick={() => navigate('/profile')}>Quay lại profile</button>
      </div>

      <div className="page-nav-row">
        <Link to="/profile" className="page-nav-chip"><Home size={14} /> Hồ sơ</Link>
        <Link to="/offers" className="page-nav-chip"><ChevronRight size={14} /> Ưu đãi</Link>
        <Link to="/favorites" className="page-nav-chip"><Heart size={14} /> Yêu thích</Link>
      </div>

      <div className="commerce-card-grid utilities-grid">
        {utilities.map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.title} className="commerce-card utility-item" onClick={() => navigate(item.href)}>
              <div className="commerce-card-icon"><Icon size={18} /></div>
              <div>
                <strong>{item.title}</strong>
                <p>{item.desc}</p>
              </div>
              <ChevronRight size={14} />
            </button>
          );
        })}
      </div>

      <div className="commerce-panel">
        <div className="section-head compact">
          <div>
            <p className="eyebrow">Đề xuất</p>
            <h3>Giao diện tiện ích theo thói quen mua sắm</h3>
          </div>
          <Star size={18} />
        </div>
        <div className="benefit-grid">
          <div className="benefit-item"><Bell size={16} /> Thông báo ưu đãi realtime</div>
          <div className="benefit-item"><Route size={16} /> Theo dõi đơn theo từng bước</div>
          <div className="benefit-item"><MapPin size={16} /> Gợi ý shop gần nhất</div>
        </div>
      </div>
    </section>
  );
}

export default UtilitiesPage;
