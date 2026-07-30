import { ChevronRight, ShoppingBag, Tag, ShieldCheck, LayoutGrid, CreditCard, Box, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function HelpHowToBuyPage() {
  const navigate = useNavigate();

  return (
    <section className="page content-section support-page">
      <div className="commerce-hero compact-hero">
        <div>
          <span className="pill"><ShoppingBag size={14} /> Hướng dẫn mua hàng</span>
          <h2>Mua hàng dễ dàng chỉ trong vài bước</h2>
          <p>Hướng dẫn này giúp bạn tìm sản phẩm, kiểm tra giá, thêm vào giỏ và thanh toán nhanh, phù hợp với cả người mới lần đầu mua.</p>
        </div>
        <button className="primary-button" onClick={() => navigate('/catalog')}>Khám phá sản phẩm <ChevronRight size={16} /></button>
      </div>

      <div className="support-step-grid">
        <div className="support-step-card">
          <strong>01</strong>
          <h3>Chọn phong cách</h3>
          <p>Sử dụng bộ lọc theo nữ/nam, phong cách và hoàn cảnh để thu hẹp sản phẩm ngay từ đầu.</p>
        </div>
        <div className="support-step-card">
          <strong>02</strong>
          <h3>Đọc mô tả</h3>
          <p>Xem kỹ thông tin chất liệu, form dáng và hướng dẫn size. Ảnh lookbook giúp bạn hiểu rõ sản phẩm khi mặc.</p>
        </div>
        <div className="support-step-card">
          <strong>03</strong>
          <h3>Thêm vào giỏ</h3>
          <p>Thêm sản phẩm và kiểm tra tổng giá, ưu đãi freeship ngay trên giỏ hàng trước khi thanh toán.</p>
        </div>
        <div className="support-step-card">
          <strong>04</strong>
          <h3>Hoàn tất đơn hàng</h3>
          <p>Chọn phương thức thanh toán, nhập địa chỉ và xác nhận đơn. Bạn sẽ nhận email xác nhận ngay lập tức.</p>
        </div>
      </div>

      <div className="support-panel">
        <div className="support-card">
          <LayoutGrid size={18} />
          <h3>Thời trang theo phong cách</h3>
          <p>Dễ dàng chọn theo phong cách, từ tối giản, công sở đến dạo phố và lễ hội.</p>
        </div>
        <div className="support-card">
          <Heart size={18} />
          <h3>Yêu thích và so sánh</h3>
          <p>Lưu sản phẩm yêu thích để so sánh nhanh, hoặc dùng bộ lọc để chọn những item phù hợp nhất.</p>
        </div>
        <div className="support-card">
          <CreditCard size={18} />
          <h3>Thanh toán an tâm</h3>
          <p>Hỗ trợ nhiều phương thức thanh toán và bảo mật thông tin để bạn đặt hàng tiện lợi.</p>
        </div>
      </div>

      <div className="support-visual-grid">
        <div className="support-visual-card">
          <img
            src="https://images.pexels.com/photos/2983464/pexels-photo-2983464.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=750&w=1260"
            alt="Chọn sản phẩm thời trang"
            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = 'https://placehold.co/900x220?text=Hình+ảnh+đang+cập+nhật&bg=eff6ff&fg=0f172a'; }}
          />
          <p>Hình ảnh sản phẩm rõ ràng giúp bạn đánh giá form dáng và chất liệu trước khi mua.</p>
        </div>
        <div className="support-visual-card">
          <img
            src="https://images.pexels.com/photos/3184398/pexels-photo-3184398.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=750&w=1260"
            alt="Thanh toán trực tuyến"
            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = 'https://placehold.co/900x220?text=Hình+ảnh+đang+cập+nhật&bg=eff6ff&fg=0f172a'; }}
          />
          <p>Thanh toán nhanh chóng với nhiều lựa chọn, từ thẻ đến ví điện tử.</p>
        </div>
      </div>
    </section>
  );
}

export default HelpHowToBuyPage;
