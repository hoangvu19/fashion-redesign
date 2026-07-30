import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  BriefcaseBusiness,
  GraduationCap,
  HeartHandshake,
  Mail,
  MapPin,
  Medal,
  Quote,
  Camera,
  LayoutGrid,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';

const openRoles = [
  {
    title: 'Marketing Specialist',
    department: 'Growth',
    location: 'TP.HCM',
    type: 'Full-time',
    description: 'Lên chiến dịch launch bộ sưu tập, tối ưu social content và performance.',
  },
  {
    title: 'Fashion Content Producer',
    department: 'Brand',
    location: 'Đà Nẵng',
    type: 'Full-time',
    description: 'Kết hợp hình ảnh, video và storytelling cho trang sản phẩm và landing page.',
  },
  {
    title: 'UI/UX Designer',
    department: 'Product',
    location: 'Remote / Hà Nội',
    type: 'Hybrid',
    description: 'Thiết kế trải nghiệm mua sắm mạch lạc, trực quan và giàu cảm xúc.',
  },
];

const benefits = [
];

const process = [
  'Ứng tuyển qua email hoặc form nhanh',
  'Phỏng vấn văn hoá và chuyên môn',
  'Làm bài test / case study ngắn',
  'Nhận offer và onboarding trong 7 ngày',
];

const teamShots = [
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900',
  'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=900',
  'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900',
  'https://images.unsplash.com/photo-1552664730-d307ca884978?w=900',
];

const cultureNumbers = [
  { label: 'Quy mô team', value: '42+' },
  { label: 'Số chiến dịch/tháng', value: '8' },
  { label: 'Tỷ lệ đề xuất được triển khai', value: '73%' },
  { label: 'Tốc độ phản hồi ứng viên', value: '< 48h' },
];

const hiringReasons = [
  'Bạn được làm việc trực tiếp với sản phẩm thật, dữ liệu thật và khách hàng thật.',
  'Mỗi vị trí đều có cơ hội nhìn thấy tác động công việc lên doanh thu, thương hiệu và trải nghiệm mua sắm.',
  'Môi trường nhỏ gọn giúp bạn chủ động, ít tầng nấc và phát triển nhanh hơn.',
];

const teamValues = [
  'Chúng tôi ưu tiên tốc độ thử nghiệm nhưng không đánh đổi chất lượng hình ảnh và nội dung.',
  'Mỗi chiến dịch đều có mục tiêu rõ: tăng nhận diện, tăng chuyển đổi hoặc làm rõ định vị thương hiệu.',
  'Team phối hợp chặt giữa sản phẩm, thiết kế, content và vận hành để trải nghiệm không bị đứt đoạn.',
];

const workRhythm = [
  {
    step: '01',
    title: 'Đặt mục tiêu',
    text: 'Mỗi tuần đều bắt đầu bằng việc xác định chiến dịch, chỉ số và đầu việc ưu tiên.',
  },
  {
    step: '02',
    title: 'Làm thật nhanh',
    text: 'Team ra quyết định sớm, thử creative sớm và điều chỉnh ngay khi có dữ liệu mới.',
  },
  {
    step: '03',
    title: 'Rà lại chất lượng',
    text: 'Trước khi đi xa, mọi thông điệp và hình ảnh đều được kiểm tra để giữ tính nhất quán.',
  },
];

export function CareersPage() {
  return (
    <section className="page content-section marketing-page careers-page">
      <div className="marketing-hero card-surface careers-hero">
        <div className="marketing-hero-copy">
          <span className="pill"><BriefcaseBusiness size={14} /> Tuyển dụng</span>
          <h1>Gia nhập đội ngũ đang xây dựng trải nghiệm mua sắm thời trang khác biệt.</h1>
          <p>
            Nếu bạn thích thời trang, yêu trải nghiệm số và muốn tạo ra sản phẩm có tác động thật,
            ZanyShop là nơi để bạn làm điều đó cùng một team tốc độ cao. Trang tuyển dụng này mô tả rõ vị trí
            đang mở, văn hoá làm việc, hình ảnh đội ngũ và quy trình gia nhập để ứng viên nhìn thấy bức tranh đầy đủ.
          </p>
          <div className="marketing-hero-actions">
            <Link to="mailto:careers@zanyshop.vn" className="primary-button">
              Ứng tuyển ngay <Mail size={16} />
            </Link>
            <Link to="/gioi-thieu" className="secondary-button">
              Xem giới thiệu thương hiệu
            </Link>
          </div>
          <div className="marketing-hero-badges">
            <span><Users size={14} /> Team nhỏ, tốc độ cao</span>
            <span><BadgeCheck size={14} /> Môi trường minh bạch</span>
            <span><Sparkles size={14} /> Sản phẩm đang tăng trưởng</span>
          </div>
        </div>

        <div className="marketing-hero-visual careers-visual">
          <img src={teamShots[0]} alt="Đội ngũ làm việc" className="careers-visual-main" />
          <div className="careers-visual-grid">
            <img src={teamShots[1]} alt="Họp team" />
            <img src={teamShots[2]} alt="Lên ý tưởng sản phẩm" />
          </div>
          <div className="hero-visual-card">
            <div className="hero-visual-card-value">15+</div>
            <p>Vị trí mở rộng theo từng quý, trải đều sản phẩm, nội dung và growth.</p>
          </div>
        </div>
      </div>

      <div className="marketing-stats-grid">
        {cultureNumbers.map((item) => (
          <article key={item.label} className="marketing-stat-card card-surface">
            <div className="marketing-stat-value">{item.value}</div>
            <div className="marketing-stat-label">{item.label}</div>
          </article>
        ))}
      </div>

      <div className="marketing-split-grid">
        <article className="card-surface marketing-story-card">
          <div className="section-kicker"><Users size={14} /> Chúng tôi đang xây gì?</div>
          <h2>Một thương hiệu thời trang có tốc độ, có gu và có khả năng kể chuyện rõ ràng.</h2>
          <p>
            Trang tuyển dụng không chỉ để đăng vị trí trống. Nó phải cho ứng viên thấy bức tranh lớn hơn:
            thương hiệu đang đi đâu, đội ngũ vận hành như thế nào và vì sao công việc ở đây có tác động thật.
          </p>
          <ul className="marketing-bullet-list">
            {teamValues.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>

        <article className="card-surface marketing-pillars-card">
          <div className="section-kicker"><Camera size={14} /> Nhịp làm việc</div>
          <h2>Vào team là vào một chu trình làm việc rõ ràng và rất thực tế.</h2>
          <div className="marketing-pillar-list">
            {workRhythm.map((item) => (
              <div key={item.step} className="marketing-pillar-item">
                <div className="marketing-pillar-icon"><Sparkles size={18} /></div>
                <div>
                  <h3>{item.step} - {item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>

      <article className="card-surface marketing-pillars-card">
        <div className="section-kicker"><BarChart3 size={14} /> Văn hoá đội ngũ</div>
        <div className="marketing-pillar-list">
          {[
            { title: 'Tốc độ', text: 'Quyết định nhanh, thử nhanh, đo nhanh.' },
            { title: 'Gu thẩm mỹ', text: 'Chú ý từng ảnh, từng câu chữ, từng điểm chạm.' },
            { title: 'Tác động', text: 'Mỗi việc làm đều gắn với kết quả đo được.' },
          ].map((item) => (
            <div key={item.title} className="marketing-pillar-item">
              <div className="marketing-pillar-icon"><Sparkles size={18} /></div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </article>

      <div className="marketing-split-grid">
        <article className="card-surface marketing-story-card">
          <div className="section-kicker"><Camera size={14} /> Ảnh đội ngũ</div>
          <h2>Không gian làm việc giàu năng lượng, nơi ý tưởng được thử thật nhanh.</h2>
          <p>
            Chúng tôi coi hình ảnh team, sản phẩm và quy trình làm việc là một phần của thương hiệu tuyển dụng.
            Ứng viên cần thấy được môi trường, cách cộng tác và nhịp độ công việc trước khi gia nhập.
          </p>
          <div className="marketing-gallery" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            {teamShots.map((image, index) => (
              <img key={image} src={image} alt={`Hình đội ngũ ${index + 1}`} className="marketing-gallery-image" />
            ))}
          </div>
        </article>

        <article className="card-surface marketing-pillars-card">
          <div className="section-kicker"><BarChart3 size={14} /> Vì sao nên vào team?</div>
          <div className="marketing-pillar-list">
            {hiringReasons.map((item) => (
              <div key={item} className="marketing-pillar-item">
                <div className="marketing-pillar-icon"><Sparkles size={18} /></div>
                <div>
                  <h3>Trải nghiệm thực chiến</h3>
                  <p>{item}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="story-quote">
            <Quote size={18} /> "Chúng tôi không tuyển người chỉ để lấp chỗ trống, mà để cùng xây một thương hiệu tốt hơn."
          </div>
        </article>
      </div>

      <div className="marketing-split-grid">
        <article className="card-surface marketing-story-card">
          <div className="section-kicker"><Users size={14} /> Chúng tôi tìm ai?</div>
          <h2>Người thích làm thật, học nhanh và có gu thẩm mỹ rõ ràng.</h2>
          <p>
            ZanyShop phù hợp với những người muốn làm việc trong một môi trường đa chức năng, nơi
            marketing, thiết kế, thương mại điện tử và chăm sóc khách hàng cùng hướng về một trải nghiệm mua sắm.
          </p>
          <ul className="marketing-bullet-list">
            <li>Chủ động, trách nhiệm và giao tiếp rõ ràng</li>
            <li>Quan tâm đến chi tiết hình ảnh, sản phẩm và nội dung</li>
            <li>Thích đo lường hiệu quả bằng dữ liệu thực</li>
          </ul>
        </article>

        <article className="card-surface marketing-pillars-card">
          <div className="section-kicker"><HeartHandshake size={14} /> Quyền lợi nổi bật</div>
          <div className="marketing-pillar-list">

      <article className="card-surface recruitment-section">
        <div className="section-kicker"><LayoutGrid size={14} /> Văn hoá làm việc</div>
        <div className="recruitment-grid">
          <article className="recruitment-card">
            <strong>Nhịp làm việc rõ ràng</strong>
            <p>Ưu tiên ngắn gọn, minh bạch và phản hồi nhanh giữa sản phẩm, marketing và chăm sóc khách hàng.</p>
          </article>
          <article className="recruitment-card">
            <strong>Ưu tiên học hỏi</strong>
            <p>Nhân sự mới được đồng hành bằng tài liệu, mentor và bài test thực tế để bắt nhịp nhanh hơn.</p>
          </article>
          <article className="recruitment-card">
            <strong>Đo lường bằng kết quả</strong>
            <p>Mỗi chiến dịch đều có số liệu theo dõi để team biết điều gì đang hoạt động và cần tối ưu tiếp.</p>
          </article>
        </div>
      </article>
          </div>
        </article>
      </div>

      <article className="card-surface recruitment-section">
        <div className="section-kicker"><Sparkles size={14} /> Vị trí đang mở</div>
        <div className="recruitment-grid">
          {openRoles.map((role) => (
            <article key={role.title} className="recruitment-card">
              <div className="recruitment-card-top">
                <strong>{role.title}</strong>
                <span>{role.type}</span>
              </div>
              <p className="recruitment-meta"><MapPin size={14} /> {role.location} • {role.department}</p>
              <p>{role.description}</p>
              <Link to="mailto:careers@zanyshop.vn" className="mini-link">
                Gửi CV <ArrowRight size={14} />
              </Link>
            </article>
          ))}
        </div>
      </article>

      <div className="marketing-split-grid">
        <article className="card-surface recruitment-process-card">
          <div className="section-kicker"><BadgeCheck size={14} /> Quy trình tuyển dụng</div>
          <ol className="recruitment-process-list">
            {process.map((step, index) => (
              <li key={step}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </article>

        <article className="card-surface recruitment-gallery-card">
          <div className="section-kicker"><TrendingUp size={14} /> Môi trường làm việc</div>
          <div className="recruitment-gallery">
            {teamShots.map((image, index) => (
              <img key={image} src={image} alt={`Không gian làm việc ${index + 1}`} />
            ))}
          </div>
        </article>
      </div>

      <article className="card-surface marketing-gallery-card">
        <div className="section-kicker"><Camera size={14} /> Dấu ấn môi trường</div>
        <h2>Ảnh team, góc làm việc và nhịp họp nhanh tạo cảm giác rất “real”.</h2>
        <p>
          Trang tuyển dụng cần vừa có dữ liệu, vừa có cảm xúc. Chúng tôi thêm ảnh minh chứng để ứng viên hình dung
          được không khí, tinh thần và cách mọi người phối hợp trong team.
        </p>
        <div className="marketing-gallery">
          {teamShots.map((image, index) => (
            <img key={image} src={image} alt={`Môi trường làm việc ${index + 1}`} className="marketing-gallery-image" />
          ))}
        </div>
      </article>

      <article className="card-surface marketing-cta">
        <div>
          <div className="section-kicker"><Mail size={14} /> Cơ hội tiếp theo</div>
          <h2>Gửi CV ngay hôm nay để trở thành một phần của thương hiệu đang lớn nhanh.</h2>
        </div>
        <Link to="mailto:careers@zanyshop.vn" className="primary-button">
          careers@zanyshop.vn <ArrowRight size={16} />
        </Link>
      </article>
    </section>
  );
}

export default CareersPage;
