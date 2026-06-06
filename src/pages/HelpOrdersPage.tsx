import { ChevronRight, Package, Search, ShieldCheck, Clock3, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function HelpOrdersPage() {
  const navigate = useNavigate();

  return (
    <section className="page content-section support-page">
      <div className="commerce-hero compact-hero">
        <div>
          <span className="pill"><Package size={14} /> Tra cứu đơn hàng</span>
          <h2>Kiểm tra tình trạng đơn hàng thật nhanh</h2>
          <p>Giúp bạn biết đơn đã xác nhận, đang giao hay đã hoàn tất chỉ trong vài thao tác.</p>
        </div>
        <button className="primary-button" onClick={() => navigate('/profile/orders')}>Xem lịch sử đơn <ChevronRight size={16} /></button>
      </div>

      <div className="support-panel">
        <div className="support-card">
          <Search size={18} />
          <h3>Nhập mã đơn</h3>
          <p>Truy cập trang Lịch sử đơn hàng, nhập hoặc chọn mã đơn để xem chi tiết nhanh.</p>
        </div>
        <div className="support-card">
          <Clock3 size={18} />
          <h3>Xem trạng thái</h3>
          <p>Đơn hàng được chia thành Chờ xác nhận, Chờ lấy hàng, Đang giao và Đã giao để bạn nắm rõ tình hình.</p>
        </div>
        <div className="support-card">
          <MessageCircle size={18} />
          <h3>Hỗ trợ nhanh</h3>
          <p>Nếu cần thay đổi giao hàng, đổi trả hoặc kiểm tra chậm đơn, liên hệ ngay hotline hoặc email.</p>
        </div>
      </div>

      <div className="support-step-grid">
        <div className="support-step-card">
          <strong>01</strong>
          <h3>Nhập mã đơn</h3>
          <p>Mã đơn nằm trong email hoặc SMS xác nhận. Bạn chỉ cần dán vào ô tra cứu để tìm đúng đơn.</p>
        </div>
        <div className="support-step-card">
          <strong>02</strong>
          <h3>Chọn trạng thái</h3>
          <p>Xem trạng thái đơn để biết đã đóng gói, xuất kho hay đang giao đến đâu.</p>
        </div>
        <div className="support-step-card">
          <strong>03</strong>
          <h3>Liên hệ khi cần</h3>
          <p>Đơn hàng chậm quá 48h? Gọi ngay hotline hoặc gửi email hỗ trợ để được xử lý nhanh.</p>
        </div>
      </div>

      <div className="support-visual-grid">
        <div className="support-visual-card">
          <img
            src="https://images.pexels.com/photos/3945663/pexels-photo-3945663.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=750&w=1260"
            alt="Giao diện tra cứu đơn hàng"
            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = 'https://placehold.co/900x220?text=Hình+ảnh+tra+cứu+đơn&bg=eff6ff&fg=0f172a'; }}
          />
          <p>Giao diện tra cứu giúp bạn xem nhanh thông tin đơn theo mã và tình trạng giao nhận.</p>
        </div>
        <div className="support-visual-card">
          <img
            src="https://images.pexels.com/photos/3861974/pexels-photo-3861974.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=750&w=1260"
            alt="Đơn hàng đang giao"
            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = 'https://placehold.co/900x220?text=Hình+ảnh+đang+cập+nhật&bg=eff6ff&fg=0f172a'; }}
          />
          <p>Nhận biết mức độ giao hàng thông qua trạng thái và ước lượng thời gian đến.</p>
        </div>
      </div>
    </section>
  );
}

export default HelpOrdersPage;
