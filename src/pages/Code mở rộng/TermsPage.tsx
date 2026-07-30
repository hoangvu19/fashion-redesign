import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Clock3, FileText, Gavel, Mail, ShieldCheck, Sparkles } from 'lucide-react';

const sections = [
  {
    title: '1. Chấp nhận điều khoản',
    body: 'Khi truy cập và mua sắm tại ZanyShop, bạn đồng ý với các điều khoản sử dụng, chính sách giao hàng, đổi trả và bảo mật dữ liệu được công bố trên website.',
  },
  {
    title: '2. Tài khoản và bảo mật',
    body: 'Bạn chịu trách nhiệm giữ an toàn cho thông tin đăng nhập, không chia sẻ tài khoản và thông báo ngay khi phát hiện truy cập bất thường.',
  },
  {
    title: '3. Giá cả và đơn hàng',
    body: 'Giá hiển thị có thể thay đổi theo chương trình khuyến mãi. Đơn hàng chỉ được xác nhận khi hệ thống và bộ phận chăm sóc khách hàng chấp nhận.',
  },
  {
    title: '4. Quyền sở hữu nội dung',
    body: 'Hình ảnh, mô tả, thiết kế giao diện và nội dung trên website thuộc quyền sở hữu của ZanyShop hoặc đối tác được cấp phép sử dụng.',
  },
];

const commitments = [
  'Thông tin sản phẩm rõ ràng, có mô tả, ảnh minh hoạ và ghi chú kích thước.',
  'Chính sách đổi trả được trình bày minh bạch để khách dễ theo dõi trước khi thanh toán.',
  'Đội ngũ hỗ trợ phản hồi trong giờ làm việc để xử lý các vấn đề liên quan đến đơn hàng.',
];

export function TermsPage() {
  return (
    <section className="page content-section marketing-page legal-page">
      <div className="marketing-hero card-surface">
        <div className="marketing-hero-copy">
          <span className="pill"><Gavel size={14} /> Điều khoản sử dụng</span>
          <h1>Quy định rõ ràng để trải nghiệm mua sắm luôn minh bạch và nhất quán.</h1>
          <p>
            Trang điều khoản này tóm tắt những nguyên tắc chính khi bạn sử dụng website, đặt hàng, thanh toán
            và tương tác với dịch vụ của ZanyShop.
          </p>
          <div className="marketing-hero-actions">
            <Link to="/chinh-sach-bao-mat" className="primary-button">
              Xem chính sách bảo mật <ArrowRight size={16} />
            </Link>
            <Link to="/gioi-thieu" className="secondary-button">
              Về trang giới thiệu
            </Link>
          </div>
          <div className="marketing-hero-badges">
            <span><BadgeCheck size={14} /> Minh bạch giao dịch</span>
            <span><ShieldCheck size={14} /> Bảo vệ quyền lợi khách hàng</span>
            <span><Clock3 size={14} /> Cập nhật định kỳ</span>
          </div>
        </div>

        <div className="marketing-hero-visual">
          <img
            src="https://images.unsplash.com/photo-1524069290683-0457abfe42c3?w=1200"
            alt="Tài liệu và quy định dịch vụ"
            className="hero-visual-main"
          />
          <div className="hero-visual-card">
            <div className="hero-visual-card-value">2026</div>
            <p>Phiên bản điều khoản đang áp dụng cho trải nghiệm mua sắm hiện tại.</p>
          </div>
        </div>
      </div>

      <div className="marketing-stats-grid">
        {[
          { value: '2026.06', label: 'Phiên bản áp dụng' },
          { value: '< 24h', label: 'Cam kết phản hồi hỗ trợ' },
          { value: '3 bước', label: 'Quy trình mua hàng tiêu chuẩn' },
          { value: '1', label: 'Nguồn điều khoản chính thức' },
        ].map((item) => (
          <article key={item.label} className="marketing-stat-card card-surface">
            <div className="marketing-stat-value">{item.value}</div>
            <div className="marketing-stat-label">{item.label}</div>
          </article>
        ))}
      </div>

      <article className="card-surface marketing-gallery-card">
        <div className="section-kicker"><Sparkles size={14} /> Sơ đồ quy định</div>
        <h2>Những mảng nội dung pháp lý được đặt rõ ràng để bạn đọc nhanh và hiểu nhanh.</h2>
        <div className="marketing-stats-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
          {sections.map((section) => (
            <div key={section.title} className="marketing-stat-card">
              <div className="marketing-stat-label">{section.title}</div>
              <div className="marketing-stat-value" style={{ fontSize: '1.05rem' }}>{section.body.slice(0, 66)}...</div>
            </div>
          ))}
        </div>
      </article>

      <div className="marketing-split-grid">
        <article className="card-surface marketing-story-card">
          <div className="section-kicker"><FileText size={14} /> Phạm vi áp dụng</div>
          <h2>Điều khoản này áp dụng cho toàn bộ người dùng trên website và các kênh liên quan.</h2>
          <p>
            Bao gồm người truy cập không đăng nhập, khách đã có tài khoản, người mua hàng, người nhận hàng
            và các đối tác sử dụng dịch vụ tích hợp với website.
          </p>
          <div className="story-quote">
            <Sparkles size={18} /> Chúng tôi cố gắng viết mọi quy định theo cách dễ đọc, dễ hiểu và dễ tra cứu.
          </div>
        </article>

        <article className="card-surface marketing-pillars-card">
          <div className="section-kicker"><ShieldCheck size={14} /> Cam kết của chúng tôi</div>
          <div className="marketing-pillar-list">
            {commitments.map((item) => (
              <div key={item} className="marketing-pillar-item">
                <div className="marketing-pillar-icon"><BadgeCheck size={18} /></div>
                <div>
                  <h3>Quyền lợi khách hàng</h3>
                  <p>{item}</p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>

      <div className="marketing-split-grid">
        <article className="card-surface marketing-story-card">
          <div className="section-kicker"><BadgeCheck size={14} /> Quyền và trách nhiệm</div>
          <h2>Khách hàng có quyền được giải thích, được hỗ trợ và được cập nhật chính sách rõ ràng.</h2>
          <p>Người dùng có quyền yêu cầu hỗ trợ, xem lại thông tin và nhận xác nhận khi có thay đổi quan trọng.</p>
        </article>

        <article className="card-surface marketing-pillars-card">
          <div className="section-kicker"><Mail size={14} /> Liên hệ hỗ trợ</div>
          <div className="marketing-pillar-list">
            {commitments.map((item) => (
              <div key={item} className="marketing-pillar-item">
                <div className="marketing-pillar-icon"><Clock3 size={18} /></div>
                <div>
                  <h3>Thông tin minh bạch</h3>
                  <p>{item}</p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>

      <article className="card-surface marketing-pillars-card">
        <div className="section-kicker"><Gavel size={14} /> Các điều khoản chính</div>
        <div className="marketing-pillar-list">
          {sections.map((section) => (
            <div key={section.title} className="marketing-pillar-item">
              <div className="marketing-pillar-icon"><FileText size={18} /></div>
              <div>
                <h3>{section.title}</h3>
                <p>{section.body}</p>
              </div>
            </div>
          ))}
        </div>
      </article>

      <article className="card-surface marketing-gallery-card">
        <div className="section-kicker"><Mail size={14} /> Liên hệ về điều khoản</div>
        <h2>Nếu bạn cần làm rõ một quy định, hãy liên hệ đội ngũ hỗ trợ.</h2>
        <p>hotro@abbeautyworld.com hoặc hotline 1900 886899 trong giờ làm việc. Chúng tôi phản hồi rõ ràng, ngắn gọn và đúng trọng tâm.</p>
      </article>
    </section>
  );
}

export default TermsPage;
