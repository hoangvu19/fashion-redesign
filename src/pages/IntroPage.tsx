import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Building2,
  Camera,
  HeartHandshake,
  LineChart,
  LayoutGrid,
  Quote,
  Sparkles,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  WandSparkles,
} from 'lucide-react';

const highlights = [
  { label: 'Năm kinh nghiệm', value: '8+' },
  { label: 'Khách hàng tin chọn', value: '120K+' },
  { label: 'Đối tác thời trang', value: '350+' },
  { label: 'Mức hài lòng', value: '98%' },
];

const pillars = [
  {
    icon: ShieldCheck,
    title: 'Chuẩn chọn lọc',
    description: 'Mỗi bộ sưu tập đều được kiểm duyệt về chất liệu, form dáng và trải nghiệm mặc thực tế.',
  },
  {
    icon: Sparkles,
    title: 'Phong cách dẫn đầu',
    description: 'Cập nhật xu hướng nhanh, tối ưu thành outfit dễ mặc, dễ phối và phù hợp nhiều hoàn cảnh.',
  },
  {
    icon: HeartHandshake,
    title: 'Dịch vụ tận tâm',
    description: 'Tư vấn size, chăm sóc đơn hàng và hậu mãi đều được xây dựng để khách mua thật yên tâm.',
  },
];

const milestones = [
  {
    year: '2024',
    title: 'Củng cố nền tảng',
    description: 'Chuẩn hoá hình ảnh, mô tả sản phẩm và cách trình bày danh mục để khách hiểu nhanh hơn.',
    outcome: 'Tăng độ rõ ràng trong trải nghiệm mua sắm.',
  },
  {
    year: '2025',
    title: 'Mở rộng trải nghiệm',
    description: 'Đẩy mạnh lookbook, gợi ý phối đồ và các điểm chạm nội dung để thương hiệu dễ nhớ hơn.',
    outcome: 'Nâng tỷ lệ quay lại và mức độ tương tác.',
  },
  {
    year: '2026',
    title: 'Hoàn thiện chuẩn cao cấp',
    description: 'Tập trung vào cá nhân hoá, tốc độ phục vụ và cảm giác mua sắm như một showroom số.',
    outcome: 'Xây trải nghiệm premium nhất quán trên mọi kênh.',
  },
];

const proofPoints = [
  {
    title: 'Ảnh thật, ánh sáng thật',
    description: 'Mỗi bộ sưu tập đều có ảnh trưng bày và ảnh chụp cận chất liệu để khách tự tin hơn trước khi đặt hàng.',
  },
  {
    title: 'Chọn lọc theo gu',
    description: 'Danh mục được chia theo phong cách và nhu cầu mặc thực tế: đi làm, đi chơi, dạo phố, dự tiệc.',
  },
  {
    title: 'Tư vấn trước khi mua',
    description: 'Mô tả size, form, chất liệu và phối đồ được trình bày rõ ràng để giảm tối đa việc đổi trả.',
  },
];

const brandProfile = [
  'Chúng tôi chọn lọc từng sản phẩm như một stylist chọn outfit cho khách thật.',
  'Mô tả size, chất liệu và cách phối được viết rõ để người xem hiểu ngay món đồ phù hợp với ai.',
  'Hình ảnh lookbook, ảnh cận chất liệu và ảnh mặc thật luôn đi cùng nhau để giảm cảm giác phải đoán.',
];

const shoppingJourney = [
  {
    step: '01',
    title: 'Tìm cảm hứng',
    description: 'Khách bắt đầu từ phong cách: tối giản, công sở, đi chơi hay dự tiệc.',
  },
  {
    step: '02',
    title: 'Hiểu sản phẩm',
    description: 'Mỗi item có ảnh thật, thông số rõ và ghi chú form dáng để dễ quyết định hơn.',
  },
  {
    step: '03',
    title: 'Chọn theo nhu cầu',
    description: 'Bộ lọc và gợi ý được chia theo tình huống mặc, chất liệu và mức độ linh hoạt.',
  },
  {
    step: '04',
    title: 'Mua xong vẫn được đồng hành',
    description: 'Đổi trả, chăm sóc đơn và tư vấn sau mua đều được giữ ở mức dễ hiểu, dễ tiếp cận.',
  },
  {
    step: '05',
    title: 'Được gợi ý phối sẵn',
    description: 'Mỗi sản phẩm đều đi kèm gợi ý mix-match để khách đỡ mất thời gian suy nghĩ.',
  },
  {
    step: '06',
    title: 'Nhận hỗ trợ nhanh',
    description: 'Đội ngũ hỗ trợ phản hồi nhanh cho câu hỏi size, màu sắc và trạng thái đơn hàng.',
  },
];

const timelineThemes = [
  {
    title: '2024',
    text: 'Chuẩn hoá hình ảnh và nội dung để mỗi danh mục nhìn vào là hiểu ngay giá trị chính.',
  },
  {
    title: '2025',
    text: 'Mở rộng lookbook, phối đồ và câu chuyện thương hiệu để tăng mức ghi nhớ.',
  },
  {
    title: '2026',
    text: 'Nâng trải nghiệm lên mức showroom số, ưu tiên tốc độ và sự nhất quán trên mọi điểm chạm.',
  },
];

const servicePillars = [
  'Mỗi bước trong trải nghiệm đều có thông tin rõ ràng để khách không phải đoán.',
  'Ảnh, mô tả và gợi ý phối đồ được viết cùng một giọng thương hiệu.',
  'Hỗ trợ sau mua được giữ nhanh, gọn và dễ hiểu ở mọi kênh liên hệ.',
];

const lookbookShots = [
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900',
  'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=900',
  'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=900',
  'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=900',
];

const materialShots = [
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900',
  'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=900',
  'https://images.unsplash.com/photo-1554568218-0f1715e72254?w=900',
  'https://images.unsplash.com/photo-1469398715555-76331d3c9f5d?w=900',
];

const storeShots = [
  'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1520975911770-2b7c9f7b4f7f?w=900&auto=format&fit=crop&q=80',
];

const teamShots = [
  'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=900',
  'https://images.unsplash.com/photo-1552664730-d307ca884978?w=900',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900',
  'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900',
];

const lifestyleShots = [
  'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519744792095-2f2205e87b6f?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1515562141207-7a88fb7e4a28?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=900&auto=format&fit=crop&q=80',
];

const imageShowcaseGroups = [
  {
    title: 'Ảnh lookbook',
    description: 'Bố cục tạo mood, tôn outfit và giúp khách nhìn ra phong cách tổng thể ngay từ cái nhìn đầu tiên.',
    images: lookbookShots.slice(0, 2),
  },
  {
    title: 'Ảnh đội ngũ',
    description: 'Khoảnh khắc làm việc, lên ý tưởng và phối hợp giúp thương hiệu có cảm giác thật hơn.',
    images: teamShots.slice(0, 2),
  },
  {
    title: 'Ảnh lifestyle',
    description: 'Đồ mặc đời thường, phong cách nam tính và cả đồng hồ thời trang để mở rộng cảm hứng phối đồ.',
    images: lifestyleShots.slice(0, 2),
  },
];

const partnerLogos = ['Summer Lab', 'Mono Wear', 'Studio 21', 'AIRism Select', 'Linen Lab', 'Urban Fit'];

// Curated evidence images for the "Hình ảnh minh chứng" gallery — mixed, varied and reliable URLs
const evidenceShots = [
  lookbookShots[0],
  materialShots[0],
  storeShots[0],
  lifestyleShots[0],
  teamShots[0],
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?w=900&auto=format&fit=crop&q=80',
];
const evidenceShotsDuplicate = [
  lookbookShots[1],
  materialShots[1],
  storeShots[1],
  lifestyleShots[1],
  teamShots[1],
  'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=900&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1515562141207-7a88fb7e4a28?w=900&auto=format&fit=crop&q=80',
];

export function IntroPage() {
  return (
    <section className="page content-section marketing-page intro-page">
      <div className="marketing-hero card-surface">
        <div className="marketing-hero-copy">
          <span className="pill"><WandSparkles size={14} /> Giới thiệu thương hiệu</span>
          <h1>Thời trang hiện đại, tinh gọn và đủ cảm hứng để mặc mỗi ngày.</h1>
          <p>
            ZanyShop được xây dựng như một thương hiệu thời trang dành cho người muốn mặc đẹp nhanh hơn,
            chọn đồ dễ hơn và vẫn giữ được dấu ấn cá nhân trong từng outfit.
          </p>

          <div className="marketing-hero-actions">
            <Link to="/catalog" className="primary-button">
              Khám phá bộ sưu tập <ArrowRight size={16} />
            </Link>
            <Link to="/tuyen-dung" className="secondary-button">
              Xem đội ngũ của chúng tôi
            </Link>
          </div>

          <div className="marketing-hero-badges">
            <span><BadgeCheck size={14} /> Hàng chọn lọc</span>
            <span><Store size={14} /> Hơn 350 đối tác</span>
            <span><ShoppingBag size={14} /> Giao diện mua nhanh</span>
          </div>
        </div>

        <div className="marketing-hero-visual">
          <div className="hero-visual-stack">
            <img src={lookbookShots[0]} alt="Ảnh lookbook thời trang" className="hero-visual-main" />
            <img src={lifestyleShots[0]} alt="Ảnh lifestyle thời trang nam" className="hero-visual-secondary" />
            <img src={materialShots[0]} alt="Ảnh chất liệu cận cảnh" className="hero-visual-tertiary" />
          </div>
          <div className="hero-visual-card">
            <div className="hero-visual-card-value">4.8/5</div>
            <p>Điểm hài lòng trung bình từ khách hàng sau trải nghiệm mua sắm.</p>
          </div>
        </div>
      </div>

      <div className="marketing-stats-grid">
        {highlights.map((item) => (
          <article key={item.label} className="marketing-stat-card card-surface">
            <div className="marketing-stat-value">{item.value}</div>
            <div className="marketing-stat-label">{item.label}</div>
          </article>
        ))}
      </div>

      <div className="marketing-split-grid">
        <article className="card-surface marketing-story-card">
          <div className="section-kicker"><Users size={14} /> Chúng tôi là ai?</div>
          <h2>Một thương hiệu thời trang được xây để khách nhìn là hiểu, mặc là thấy tự tin.</h2>
          <p>
            ZanyShop không chỉ là nơi bán quần áo. Chúng tôi thiết kế toàn bộ trải nghiệm xoay quanh việc giúp
            khách hàng hiểu sản phẩm nhanh hơn: ảnh rõ hơn, mô tả thật hơn và ngữ cảnh sử dụng cụ thể hơn.
          </p>
          <div className="marketing-gallery marketing-gallery--small">
            {[lookbookShots[1], materialShots[1], teamShots[0], lifestyleShots[1]].map((image, index) => (
              <img key={image} src={image} alt={`Bối cảnh thương hiệu ${index + 1}`} className="marketing-gallery-image" />
            ))}
          </div>
          <ul className="marketing-bullet-list">
            {brandProfile.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>

        <article className="card-surface marketing-pillars-card">
          <h2>Ảnh chụp được dùng như một phần của ngôn ngữ thương hiệu.</h2>
          <p>
            Từng bức ảnh đều nhằm trả lời một câu hỏi rất thực tế: chất liệu này trông ra sao, form này lên người
            thế nào, và bộ đồ này phù hợp với tình huống nào trong đời sống hàng ngày?
          </p>
          <div className="image-hub-grid">
            {imageShowcaseGroups.map((group) => (
              <article key={group.title} className="image-hub-card">
                <div className="section-kicker"><Camera size={14} /> {group.title}</div>
                <p>{group.description}</p>
                <div className="marketing-gallery marketing-gallery--small image-hub-gallery">
                  {group.images.map((image, index) => (
                    <img key={`${group.title}-${image}`} src={image} alt={`${group.title} ${index + 1}`} className="marketing-gallery-image" />
                  ))}
                </div>
              </article>
            ))}
          </div>
        </article>
      </div>

      <article className="card-surface marketing-pillars-card">
        <div className="section-kicker"><BarChart3 size={14} /> Chỉ số thương hiệu</div>
        <p className="marketing-section-note">
          ZanyShop đang theo đuổi một tiêu chuẩn rất rõ: thương hiệu phải giúp khách hiểu sản phẩm nhanh hơn,
          tin tưởng hơn và quyết định gọn hơn.
        </p>
        <div className="marketing-pillar-list marketing-pillar-list--compact">
          {timelineThemes.map((item) => (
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

      <article className="card-surface marketing-story-card full-bleed">
        <div className="section-kicker"><Camera size={14} /> Hình ảnh minh chứng</div>
        <h2>Không gian trưng bày được dựng như một bộ lookbook thu nhỏ.</h2>
        <p>
          Chúng tôi chú trọng hình ảnh thực tế: phối cảnh, ánh sáng, cận chất liệu và ảnh sản phẩm trên người thật.
          Điều đó giúp khách hàng nhìn ra form dáng, màu sắc và độ rủ của từng item trước khi quyết định mua.
        </p>
        <div className="marketing-gallery bento-grid">
          {storeShots.slice(0, 5).map((image, index) => (
            <img key={`store-${index}`} src={image} alt={`Hình minh hoạ không gian ${index + 1}`} className="marketing-gallery-image" />
          ))}
        </div>
      </article>

      <div className="marketing-split-grid">
        <article className="card-surface marketing-story-card">
          <div className="section-kicker"><Building2 size={14} /> Câu chuyện thương hiệu</div>
          <h2>Chúng tôi tin thời trang tốt phải vừa đẹp, vừa dễ sống cùng.</h2>
          <p>
            Từ cửa hàng vật lý đầu tiên cho tới trải nghiệm online hiện tại, mục tiêu của ZanyShop luôn
            rõ ràng: giúp khách hàng tìm thấy sản phẩm phù hợp nhanh hơn, tự tin hơn và ít phải đắn đo hơn.
          </p>
          <p>
            Chúng tôi chú trọng từ chất liệu, form dáng đến hình ảnh minh hoạ và mô tả sản phẩm để quá trình
            lựa chọn trở nên trực quan như bước vào một showroom thực thụ.
          </p>
          <div className="story-quote">
            <Quote size={18} /> Một thương hiệu thời trang tốt không chỉ bán đồ, mà còn giúp khách hàng tìm thấy gu của mình.
          </div>
        </article>

        <article className="card-surface marketing-pillars-card">
          <div className="section-kicker"><Users size={14} /> Giá trị cốt lõi</div>
          <div className="marketing-pillar-list">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="marketing-pillar-item">
                  <div className="marketing-pillar-icon"><Icon size={18} /></div>
                  <div>
                    <h3>{pillar.title}</h3>
                    <p>{pillar.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </div>

      <article className="card-surface marketing-pillars-card">
        <div className="section-kicker"><ShieldCheck size={14} /> Vì sao khách chọn ZanyShop?</div>
        <div className="marketing-pillar-list">
          {proofPoints.map((point) => (
            <div key={point.title} className="marketing-pillar-item">
              <div className="marketing-pillar-icon"><ShieldCheck size={18} /></div>
              <div>
                <h3>{point.title}</h3>
                <p>{point.description}</p>
              </div>
            </div>
          ))}
        </div>
      </article>

      <article className="card-surface marketing-timeline-card">
        <div className="section-kicker"><LineChart size={14} /> Hành trình phát triển</div>
        <p className="marketing-section-note">
          Dưới đây là cách ZanyShop chuyển từ nền tảng vận hành sang trải nghiệm thương hiệu có chiều sâu hơn trong
          giai đoạn 2024 đến 2026.
        </p>
        <table className="marketing-timeline-table">
          <thead>
            <tr>
              <th>Năm</th>
              <th>Mốc phát triển</th>
              <th>Diễn giải</th>
              <th>Kết quả</th>
            </tr>
          </thead>
          <tbody>
            {milestones.map((item) => (
              <tr key={item.year}>
                <td>{item.year}</td>
                <td>{item.title}</td>
                <td>{item.description}</td>
                <td>{item.outcome}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>

      <article className="card-surface marketing-gallery-card full-bleed">
        <div className="section-kicker"><Sparkles size={14} /> Hình ảnh minh chứng</div>
        <h2>Không gian trưng bày và cảm hứng phong cách</h2>
        <p>
          Ảnh lookbook, cận chất liệu và góc chụp đời thường đều được dùng để làm rõ cảm giác thật của sản phẩm.
          Khách xem xong phải hình dung được món đồ này mặc lên sẽ ra sao trong đời sống thật.
        </p>
        <div className="marketing-gallery magazine-layout">
          <div className="mag-left">
            {evidenceShots[0] && <img src={evidenceShots[0]} alt="Magazine hero" className="marketing-gallery-image" />}
          </div>
          <div className="mag-right">
            {evidenceShots.slice(1, 7).map((image, index) => (
              <img key={`mag-${index}`} src={image} alt={`Magazine tile ${index + 1}`} className="marketing-gallery-image" />
            ))}
          </div>
            <div className="mag-right">
               {evidenceShotsDuplicate.slice(1, 7).map((image, index) => (
              <img key={`mag-${index}`} src={image} alt={`Magazine tile ${index + 1}`} className="marketing-gallery-image" />
            ))}
          </div>
        </div>
      </article>

      <article className="card-surface marketing-pillars-card">
        <div className="section-kicker"><LayoutGrid size={14} /> Cách chúng tôi phục vụ</div>
        <p className="marketing-section-note">
          Mỗi bước dưới đây đều được thiết kế để khách không bị rơi vào khoảng trống thông tin. Từ lúc tìm cảm hứng,
          xem sản phẩm, cho đến sau khi mua, chúng tôi đều giữ cùng một nhịp rõ ràng và nhất quán.
        </p>
        <div className="marketing-pillar-list marketing-pillar-list--compact">
          {servicePillars.map((item) => (
            <div key={item} className="marketing-pillar-item">
              <div className="marketing-pillar-icon"><Sparkles size={18} /></div>
              <div>
                <h3>Trải nghiệm đồng bộ</h3>
                <p>{item}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="recruitment-grid" style={{ marginTop: 0 }}>
          {shoppingJourney.map((item) => (
            <article key={item.step} className="recruitment-card">
              <div className="recruitment-card-top">
                <strong>{item.step}</strong>
                <span>{item.title}</span>
              </div>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </article>

      <article className="card-surface marketing-partners-card">
        <div className="section-kicker"><Store size={14} /> Đối tác nổi bật</div>
        <div className="partner-cloud">
          {partnerLogos.map((name) => (
            <span key={name} className="partner-chip">{name}</span>
          ))}
        </div>
      </article>

      <div className="marketing-cta card-surface">
        <div>
          <div className="section-kicker"><BadgeCheck size={14} /> Sẵn sàng mua sắm</div>
          <h2>Khám phá ngay những bộ sưu tập được tuyển chọn cho bạn.</h2>
        </div>
        <Link to="/catalog" className="primary-button">
          Mở catalog <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}

export default IntroPage;
