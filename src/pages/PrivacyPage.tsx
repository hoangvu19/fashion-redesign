import { Link } from 'react-router-dom';
import { ArrowRight, Database, Eye, Globe, Lock, ShieldCheck, Users, Mail } from 'lucide-react';

const privacyPoints = [
  {
    title: 'Chúng tôi thu thập gì',
    body: 'Thông tin liên hệ, lịch sử đơn hàng, địa chỉ giao nhận, dữ liệu thiết bị và tương tác cơ bản trên website khi cần cho việc phục vụ đơn hàng và hỗ trợ khách hàng.',
  },
  {
    title: 'Chúng tôi dùng dữ liệu để làm gì',
    body: 'Xử lý đơn hàng, cải thiện trải nghiệm mua sắm, cá nhân hoá gợi ý sản phẩm, chăm sóc khách hàng và phát hiện hoạt động bất thường.',
  },
  {
    title: 'Chúng tôi chia sẻ dữ liệu với ai',
    body: 'Chỉ chia sẻ cho đơn vị vận chuyển, thanh toán, công nghệ hoặc cơ quan có thẩm quyền khi việc đó là cần thiết và tuân thủ quy định.',
  },
  {
    title: 'Quyền của bạn',
    body: 'Bạn có quyền yêu cầu xem, chỉnh sửa hoặc xoá thông tin cá nhân trong phạm vi pháp luật và chính sách nội bộ cho phép.',
  },
];

const safeguards = [
  'Mã hoá và giới hạn truy cập ở cấp hệ thống khi xử lý thông tin quan trọng.',
  'Chính sách phân quyền nội bộ để chỉ người có nhiệm vụ mới được tiếp cận dữ liệu nhạy cảm.',
  'Kiểm tra định kỳ để phát hiện và xử lý rủi ro bảo mật kịp thời.',
];

export function PrivacyPage() {
  return (
    <section className="page content-section marketing-page legal-page">
      <div className="marketing-hero card-surface">
        <div className="marketing-hero-copy">
          <span className="pill"><Lock size={14} /> Chính sách bảo mật</span>
          <h1>Bảo vệ dữ liệu cá nhân là một phần của trải nghiệm mua sắm tin cậy.</h1>
          <p>
            Chính sách này giải thích cách ZanyShop thu thập, sử dụng, lưu trữ và bảo vệ dữ liệu cá nhân
            của khách hàng trong quá trình truy cập và mua sắm trên website.
          </p>
          <div className="marketing-hero-actions">
            <Link to="/dieu-khoan-su-dung" className="primary-button">
              Xem điều khoản sử dụng <ArrowRight size={16} />
            </Link>
            <Link to="/gioi-thieu" className="secondary-button">
              Về trang giới thiệu
            </Link>
          </div>
          <div className="marketing-hero-badges">
            <span><ShieldCheck size={14} /> An toàn dữ liệu</span>
            <span><Users size={14} /> Chỉ dùng cho mục đích phục vụ khách</span>
            <span><Eye size={14} /> Minh bạch trong xử lý thông tin</span>
          </div>
        </div>

        <div className="marketing-hero-visual">
          <img
            src="https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200"
            alt="Bảo mật dữ liệu và quyền riêng tư"
            className="hero-visual-main"
          />
          <div className="hero-visual-card">
            <div className="hero-visual-card-value">Privacy</div>
            <p>Dữ liệu của bạn chỉ được dùng trong phạm vi cần thiết để phục vụ dịch vụ.</p>
          </div>
        </div>
      </div>

      <div className="marketing-stats-grid">
        <article className="marketing-stat-card card-surface"><div className="marketing-stat-value">GDPR-like</div><div className="marketing-stat-label">Nguyên tắc bảo vệ dữ liệu</div></article>
        <article className="marketing-stat-card card-surface"><div className="marketing-stat-value">24/7</div><div className="marketing-stat-label">Giám sát hệ thống</div></article>
        <article className="marketing-stat-card card-surface"><div className="marketing-stat-value">0</div><div className="marketing-stat-label">Mục đích bán dữ liệu</div></article>
        <article className="marketing-stat-card card-surface"><div className="marketing-stat-value">1</div><div className="marketing-stat-label">Kênh yêu cầu hỗ trợ quyền riêng tư</div></article>
      </div>

      <article className="card-surface marketing-gallery-card">
        <div className="section-kicker"><Database size={14} /> Dữ liệu và cách xử lý</div>
        <h2>Luồng dữ liệu được thiết kế để tối giản thông tin và giảm rủi ro.</h2>
        <div className="marketing-stats-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
          {[
            { label: 'Tỷ lệ dữ liệu tối thiểu', value: '100%' },
            { label: 'Kênh hỗ trợ riêng tư', value: '1' },
            { label: 'Chu kỳ kiểm tra', value: 'Hàng tuần' },
            { label: 'Cam kết dùng đúng mục đích', value: 'Rõ ràng' },
          ].map((item) => (
            <div key={item.label} className="marketing-stat-card">
              <div className="marketing-stat-value">{item.value}</div>
              <div className="marketing-stat-label">{item.label}</div>
            </div>
          ))}
        </div>
      </article>

      <div className="marketing-split-grid">
        <article className="card-surface marketing-story-card">
          <div className="section-kicker"><Database size={14} /> Dữ liệu nào được dùng?</div>
          <p>
            Chỉ các dữ liệu cần thiết cho hoạt động đặt hàng, giao hàng, chăm sóc khách hàng, phòng chống gian
            lận và cá nhân hoá trải nghiệm mới được xử lý trong hệ thống.
          </p>
          <div className="story-quote">
            <Globe size={18} /> Bạn luôn có quyền hỏi chúng tôi đang lưu thông tin gì và dùng cho mục đích nào.
          </div>
        </article>

        <article className="card-surface marketing-pillars-card">
          <div className="section-kicker"><ShieldCheck size={14} /> Biện pháp bảo vệ</div>
          <div className="marketing-pillar-list">
            {safeguards.map((item) => (
              <div key={item} className="marketing-pillar-item">
                <div className="marketing-pillar-icon"><Lock size={18} /></div>
                <div>
                  <h3>Giảm rủi ro truy cập</h3>
                  <p>{item}</p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>

      <article className="card-surface marketing-pillars-card">
        <div className="section-kicker"><Globe size={14} /> Luồng dữ liệu</div>
        <div className="marketing-pillar-list">
          {[
            { step: '1', title: 'Thu thập tối thiểu', desc: 'Chỉ lấy dữ liệu đủ để xử lý đơn hàng, chăm sóc và cá nhân hoá trải nghiệm.' },
            { step: '2', title: 'Xử lý có kiểm soát', desc: 'Dữ liệu được dùng trong phạm vi hệ thống nội bộ và các bên vận chuyển/thanh toán cần thiết.' },
            { step: '3', title: 'Lưu trữ an toàn', desc: 'Quyền truy cập được giới hạn, lịch sử thao tác được theo dõi và kiểm tra định kỳ.' },
            { step: '4', title: 'Xoá / chỉnh sửa khi cần', desc: 'Người dùng có thể yêu cầu cập nhật hoặc xoá dữ liệu theo chính sách và quy định áp dụng.' },
          ].map((item) => (
            <div key={item.step} className="marketing-pillar-item">
              <div className="marketing-pillar-icon"><span style={{ fontWeight: 800 }}>{item.step}</span></div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </article>

      <article className="card-surface marketing-pillars-card">
        <div className="section-kicker"><Eye size={14} /> Nội dung chính của chính sách</div>
        <div className="marketing-pillar-list">
          {privacyPoints.map((point) => (
            <div key={point.title} className="marketing-pillar-item">
              <div className="marketing-pillar-icon"><ShieldCheck size={18} /></div>
              <div>
                <h3>{point.title}</h3>
                <p>{point.body}</p>
              </div>
            </div>
          ))}
        </div>
      </article>

      <article className="card-surface marketing-gallery-card">
        <div className="section-kicker"><Mail size={14} /> Yêu cầu liên quan dữ liệu</div>
        <h2>Gửi yêu cầu kiểm tra, cập nhật hoặc xoá dữ liệu cá nhân của bạn.</h2>
        <p>hotro@abbeautyworld.com hoặc hotline 1900 886899 trong giờ làm việc.</p>
      </article>
    </section>
  );
}

export default PrivacyPage;
