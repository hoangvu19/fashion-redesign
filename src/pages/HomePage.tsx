import { useState } from 'react';
import { Bot, ShieldCheck, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { categories, vendors } from '../data/catalog';
import { ProductCard } from '../components/ProductCard';
import { SectionHeading } from '../components/SectionHeading';
import Chatbot from '../components/Chatbot';
import { loadWeatherForecast, type WeatherForecastDay } from '../lib/weatherStore';
import { homeFeaturedBlocks } from '../data/homeFeaturedMock';

const heroBannerUrl = import.meta.env.VITE_HOME_BANNER_URL || '/home-banner.png';

const homeCategories = categories;

export function HomePage() {
  const [forecast, setForecast] = useState<WeatherForecastDay[]>(() => loadWeatherForecast());

  return (
    <div className="page-stack">
      <section className="hero-banner hero-banner-fashion">
        <img
          className="hero-banner-image"
          src={heroBannerUrl}
          alt="Fashion banner"
        />
      </section>
      
      {forecast.length > 0 && (
        <section className="content-section weather-home-forecast">
          <SectionHeading
            eyebrow="Dự báo 5 ngày"
            title="Lên outfit trước cho cả tuần"
            description="Forecast lấy từ dữ liệu thời tiết gần nhất và hiển thị dưới hero để bạn xem nhanh trước khi chọn đồ."
          />

          <div className="forecast-grid home-forecast-grid">
            {forecast.map((day) => (
              <article key={day.date} className="forecast-card">
                <strong>{new Date(day.date).toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' })}</strong>
                <img src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`} alt={day.condition} />
                <span>{Math.round(day.temp)}°C</span>
                <p>{day.condition}</p>
              </article>
            ))}
          </div>
        </section>
      )}
  
      <section className="info-band">
        <div>
          <Truck size={18} /> Giao nhanh 2-3 ngày
        </div>
        <div>
          <ShieldCheck size={18} /> Đổi trả linh hoạt
        </div>
        <div>
          <Bot size={18} /> Gợi ý AI theo gu của bạn
        </div>
      </section>

      <section className="content-section">
        <SectionHeading
          eyebrow="## Khám phá theo phong cách"
          title="Khám phá theo phong cách"
          description="Trả lại toàn bộ danh mục để khách vào home là thấy đúng cấu trúc shop như trước."
        />
        <div className="category-grid category-grid-reference">
          {homeCategories.map((category) => (
            <Link key={category.name} to="/catalog" className="category-card category-card-reference">
              <div className="category-card-image-wrap" style={{ '--accent': category.accent } as React.CSSProperties}>
                <img src={category.image} alt={category.name} className="category-card-image" />
              </div>
              <span>{category.name}</span>
            </Link>
          ))}
        </div>
        <div className="category-footer-cta">
          <Link to="/catalog" className="catalog-cta">
            XEM TẤT CẢ DANH MỤC SẢN PHẨM
          </Link>
        </div>
      </section>

      <section className="content-section">
        <SectionHeading
          eyebrow="Sản phẩm nổi bật"
          title="Sản phẩm demo trên trang chủ"
          description="Chỉ hiển thị vài mẫu tiêu biểu để home gọn, nhưng vẫn có đủ cảm giác như một catalog thật."
        />
        <div className="home-featured-strip product-grid">
          {homeFeaturedBlocks[0].items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        {homeFeaturedBlocks.map((block) => (
          <div key={block.title} className="home-spotlight-block">
            <SectionHeading eyebrow={block.eyebrow} title={block.title} description={block.description} />
            <div className="product-grid home-demo-grid">
              {block.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="content-section split-section">
        <div>
          <SectionHeading
            eyebrow="Cửa hàng gần bạn"
            title="Khối vendor nhìn giống một marketplace thật"
            description="Từ code cũ, mình giữ lại tinh thần shop gần bạn nhưng đổi layout sang dạng gallery."
          />
        </div>

        <div className="vendor-grid">
          {vendors.map((vendor) => (
            <article key={vendor.name} className="vendor-card">
              <img src={vendor.logo} alt={vendor.name} />
              <div>
                <h3>{vendor.name}</h3>
                <p>{vendor.city}</p>
              </div>
              <strong>⭐ {vendor.rating}</strong>
              <span>{vendor.products} sản phẩm</span>
            </article>
          ))}
        </div>
      </section>

      <Chatbot />
    </div>
  );
}