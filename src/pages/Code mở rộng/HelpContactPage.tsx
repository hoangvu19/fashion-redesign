import { ChevronRight, MapPin, Phone, Mail, Clock3, Globe, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function HelpContactPage() {
  const navigate = useNavigate();

  return (
    <section className="page content-section support-page">
      <div className="commerce-hero compact-hero">
        <div>
          <span className="pill"><MapPin size={14} /> Liên hệ chúng tôi</span>
          <h2>Hỗ trợ khách hàng nhanh và thân thiện</h2>
          <p>Chúng tôi luôn sẵn sàng giải đáp thắc mắc về đơn hàng, đổi trả và tư vấn sản phẩm.</p>
        </div>
        <button className="primary-button" onClick={() => navigate('/')}>Về trang chủ <ChevronRight size={16} /></button>
      </div>

      <div className="support-panel contact-panel">
        <div className="support-card">
          <Phone size={18} />
          <h3>Hotline chăm sóc</h3>
          <p>1900 886899</p>
          <small>7:30 - 21:30 mỗi ngày</small>
        </div>
        <div className="support-card">
          <Mail size={18} />
          <h3>Email hỗ trợ</h3>
          <p>hotro@abbeautyworld.com</p>
          <small>Trả lời trong vòng 4 giờ làm việc.</small>
        </div>
        <div className="support-card">
          <Globe size={18} />
          <h3>Truy cập trực tuyến</h3>
          <p>Vào trang chủ để gửi yêu cầu, phản hồi hoặc kiểm tra trạng thái đơn hàng nhanh.</p>
        </div>
      </div>

      <div className="support-visual-grid">
        <div className="support-visual-card">
          <img src="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=900&auto=format&fit=crop&q=80" alt="Tư vấn khách hàng" />
          <p>Nhân viên sẵn sàng hỗ trợ qua điện thoại và email để giải quyết mọi thắc mắc.</p>
        </div>
        <div className="support-visual-card">
          <img src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900&auto=format&fit=crop&q=80" alt="Cửa hàng hỗ trợ" />
          <p>Địa chỉ cửa hàng cung cấp dịch vụ trực tiếp nếu bạn cần đổi trả hàng tại chỗ.</p>
        </div>
      </div>

      <div className="support-contact-strip">
        <div className="support-contact-item"><MessageSquare size={16} /> Hãy gửi yêu cầu bằng nội dung rõ ràng để nhận hỗ trợ nhanh hơn.</div>
        <div className="support-contact-item"><Clock3 size={16} /> Thời gian phản hồi: <strong>Trong 4 giờ</strong>.</div>
      </div>
    </section>
  );
}

export default HelpContactPage;
