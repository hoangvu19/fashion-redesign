import { ChevronRight, ShieldCheck, RefreshCcw, FileText, CheckCircle, Box } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function HelpReturnsPage() {
  const navigate = useNavigate();

  return (
    <section className="page content-section support-page">
      <div className="commerce-hero compact-hero">
        <div>
          <span className="pill"><ShieldCheck size={14} /> Chính sách đổi trả</span>
          <h2>Đổi trả minh bạch và nhanh chóng</h2>
          <p>Chúng tôi hỗ trợ đổi trả trong 7 ngày khi sản phẩm còn nguyên vẹn, đúng mẫu và chưa sử dụng.</p>
        </div>
        <button className="primary-button" onClick={() => navigate('/cart')}>Xem giỏ hàng <ChevronRight size={16} /></button>
      </div>

      <div className="support-panel">
        <div className="support-card">
          <FileText size={18} />
          <h3>Điều kiện đổi trả</h3>
          <p>Đảm bảo sản phẩm còn nguyên tem, chưa giặt và có đầy đủ phụ kiện, mác. Bao bì cần giữ nguyên để nhận hỗ trợ nhanh hơn.</p>
        </div>
        <div className="support-card">
          <RefreshCcw size={18} />
          <h3>Quy trình đổi trả</h3>
          <p>Gửi yêu cầu, đóng gói sản phẩm và chờ nhân viên xác nhận. Sau khi nhận hàng, chúng tôi sẽ xử lý đổi trả hoặc hoàn tiền.</p>
        </div>
        <div className="support-card">
          <CheckCircle size={18} />
          <h3>Hoàn tiền rõ ràng</h3>
          <p>Hoàn tiền trong vòng 3-5 ngày làm việc, về tài khoản đã dùng để thanh toán hoặc theo thỏa thuận.</p>
        </div>
      </div>

      <div className="support-step-grid">
        <div className="support-step-card">
          <strong>01</strong>
          <h3>Kiểm tra điều kiện</h3>
          <p>Đảm bảo sản phẩm còn nguyên tem, chưa sử dụng và đúng tình trạng giao hàng ban đầu.</p>
        </div>
        <div className="support-step-card">
          <strong>02</strong>
          <h3>Gửi yêu cầu</h3>
          <p>Liên hệ hotline hoặc gửi email để nhận mã đổi trả và hướng dẫn đóng gói.</p>
        </div>
        <div className="support-step-card">
          <strong>03</strong>
          <h3>Gửi hàng lại</h3>
          <p>Đóng gói sản phẩm kỹ càng và gửi về địa chỉ đối tác hoặc cửa hàng theo hướng dẫn.</p>
        </div>
      </div>

      <div className="support-visual-grid">
        <div className="support-visual-card">
          <img src="https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=900&auto=format&fit=crop&q=80" alt="Đổi trả đơn hàng" />
          <p>Hình ảnh minh họa giúp bạn hiểu rõ cách bảo quản sản phẩm khi gửi trả.</p>
        </div>
        <div className="support-visual-card">
          <img src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=900&auto=format&fit=crop&q=80" alt="Hoàn tiền nhanh chóng" />
          <p>Quy trình hoàn tiền minh bạch, tiết kiệm thời gian cho bạn.</p>
        </div>
      </div>
    </section>
  );
}

export default HelpReturnsPage;
