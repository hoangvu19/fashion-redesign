import {
  useEffect,
  useState,
  type CSSProperties
} from 'react';

import {
  RefreshCw,
  ShieldCheck,
  Truck
} from 'lucide-react';

import { Link } from 'react-router-dom';

import {
  getHomePage,
  type HomePageData,
  type HomeProduct
} from '../lib/customerApi';

import {
  ProductCard
} from '../components/ProductCard';

import {
  SectionHeading
} from '../components/SectionHeading';

import {
  loadWeatherForecast,
  type WeatherForecastDay
} from '../lib/weatherStore';

import type {
  Product,
  ProductSegment
} from '../data/catalog';

const fallbackHeroBannerUrl =
  import.meta.env.VITE_HOME_BANNER_URL ||
  '/home-banner.png';

const initialHomeData: HomePageData = {
  banners: [],
  categories: [],
  sections: {
    recommendedProducts: [],
    newestProducts: [],
    bestSellerProducts: [],
    saleProducts: []
  },
  featuredVendors: []
};

function normalizeSegment(
  segment?: string | null
): ProductSegment {
  const value =
    segment?.trim().toLowerCase();

  if (
    value === 'nu' ||
    value === 'nữ' ||
    value === 'women' ||
    value === 'female'
  ) {
    return 'nu';
  }

  if (
    value === 'nam' ||
    value === 'men' ||
    value === 'male'
  ) {
    return 'nam';
  }

  return 'phukien';
}

function normalizeProduct(
  product: HomeProduct,
  badge: string
): Product {
  const segment = normalizeSegment(
    product.segment
  );

  const price = Number(
    product.price || 0
  );

  const originalPrice = Number(
    product.originalPrice ||
    product.price ||
    0
  );

  const sold = Number(
    product.soldCount || 0
  );

  return {
    id: String(product.id),

    name:
      product.name || '',

    segment,

    category:
      product.category?.name || '',

    badge,

    price,

    originalPrice,

    rating: 0,

    sold,

    image:
      product.imageUrl || '',

    description:
      product.description || '',

    colors: [],

    sizes: [],

    reviewCount: 0,
    shippingNote: '',
    returnNote: ''
  };
}

function ProductBlock({
  eyebrow,
  title,
  description,
  products
}: {
  eyebrow?: string;
  title: string;
  description: string;
  products: Product[];
}) {
  if (products.length === 0) {
    return null;
  }

  return (
    <div className="home-spotlight-block">
      <SectionHeading
        eyebrow={eyebrow}
        title={title}
        description={description}
      />

      <div className="product-grid home-demo-grid">
        {products.map(product => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}
      </div>
    </div>
  );
}

export function HomePage() {
  const [
    forecast
  ] = useState<WeatherForecastDay[]>(
    () => loadWeatherForecast()
  );

  const [
    homeData,
    setHomeData
  ] = useState<HomePageData>(
    initialHomeData
  );

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    error,
    setError
  ] = useState<string | null>(
    null
  );

  const [
    reloadKey,
    setReloadKey
  ] = useState(0);

  useEffect(() => {
    const controller =
      new AbortController();

    let active = true;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const data =
          await getHomePage();

        if (!active) {
          return;
        }

        setHomeData({
          ...initialHomeData,
          ...data,

          banners:
            Array.isArray(data?.banners)
              ? data.banners
              : [],

          categories:
            Array.isArray(data?.categories)
              ? data.categories
              : [],

          featuredVendors:
            Array.isArray(
              data?.featuredVendors
            )
              ? data.featuredVendors
              : [],

          sections: {
            ...initialHomeData.sections,
            ...data?.sections
          }
        });
      } catch (requestError) {
        if (!active) {
          return;
        }

        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Không thể tải dữ liệu trang chủ.'
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadKey]);

  const recommendedProducts =
    homeData.sections.recommendedProducts.map(
      product =>
        normalizeProduct(
          product,
          'Gợi ý'
        )
    );

  const newestProducts =
    homeData.sections.newestProducts.map(
      product =>
        normalizeProduct(
          product,
          'Mới về'
        )
    );

  const bestSellerProducts =
    homeData.sections.bestSellerProducts.map(
      product =>
        normalizeProduct(
          product,
          'Bán chạy'
        )
    );

  const saleProducts =
    homeData.sections.saleProducts.map(
      product =>
        normalizeProduct(
          product,
          'Sale'
        )
    );

  const heroBanner =
    homeData.banners[0];

  const heroBannerUrl =
    heroBanner?.desktopImageUrl ||
    fallbackHeroBannerUrl;

  return (
    <div className="page-stack">
      {/* HERO GIỮ NGUYÊN UI CŨ */}
      <section className="hero-banner hero-banner-fashion">
        <img
          className="hero-banner-image"
          src={heroBannerUrl}
          alt={
            heroBanner?.altText ||
            heroBanner?.title ||
            'Fashion banner'
          }
        />

        {heroBanner?.redirectUrl && (
          <Link
            to={heroBanner.redirectUrl}
            className="hero-banner-link"
            aria-label={
              heroBanner.altText ||
              heroBanner.title ||
              'Xem bộ sưu tập'
            }
          />
        )}
      </section>

      {/* GIỮ DỰ BÁO THỜI TIẾT CŨ */}
      {forecast.length > 0 && (
        <section className="content-section weather-home-forecast">
          <SectionHeading
            eyebrow="Dự báo 5 ngày"
            title="Lên outfit trước cho cả tuần"
            description="Forecast lấy từ dữ liệu thời tiết gần nhất và hiển thị dưới hero để bạn xem nhanh trước khi chọn đồ."
          />

          <div className="forecast-grid home-forecast-grid">
            {forecast.map(day => (
              <article
                key={day.date}
                className="forecast-card"
              >
                <strong>
                  {new Date(
                    day.date
                  ).toLocaleDateString(
                    'vi-VN',
                    {
                      weekday: 'short',
                      day: '2-digit',
                      month: '2-digit'
                    }
                  )}
                </strong>

                <img
                  src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`}
                  alt={day.condition}
                />

                <span>
                  {Math.round(
                    day.temp
                  )}
                  °C
                </span>

                <p>{day.condition}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* THÔNG BÁO LỖI NHƯNG KHÔNG PHÁ TOÀN BỘ UI */}
      {error && (
        <section className="content-section">
          <div className="home-api-error">
            <div>
              <strong>
                Không thể tải đầy đủ dữ liệu trang chủ
              </strong>

              <p>{error}</p>
            </div>

            <button
              type="button"
              className="secondary-button"
              onClick={() =>
                setReloadKey(
                  value => value + 1
                )
              }
            >
              <RefreshCw size={16} />
              Thử lại
            </button>
          </div>
        </section>
      )}

      {/* INFO BAND GIỮ NGUYÊN */}
      <section className="info-band">
        <div>
          <Truck size={18} />
          Giao nhanh 2-3 ngày
        </div>

        <div>
          <ShieldCheck size={18} />
          Đổi trả linh hoạt
        </div>

      </section>

      {/* DANH MỤC LẤY TỪ API */}
      <section className="content-section">
        <SectionHeading
          title="Khám phá theo phong cách"
          description="Khám phá toàn bộ danh mục sản phẩm đang hoạt động trên ZanyShop."
        />

        {loading &&
        homeData.categories.length === 0 ? (
          <p className="home-loading-text">
            Đang tải danh mục...
          </p>
        ) : (
          <div className="category-grid category-grid-reference">
            {homeData.categories.map(
              category => (
                <Link
                  key={category.id}
                  to={`/catalog?category=${encodeURIComponent(
                    category.slug
                  )}`}
                  className="category-card category-card-reference"
                >
                  <div
                    className="category-card-image-wrap"
                    style={
                      {
                        '--accent':
                          category.accentColor ||
                          '#e2e8f0'
                      } as CSSProperties
                    }
                  >
                    {category.imageUrl && (
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        className="category-card-image"
                      />
                    )}
                  </div>

                  <span>
                    {category.name}
                  </span>
                </Link>
              )
            )}
          </div>
        )}

        <div className="category-footer-cta">
          <Link
            to="/catalog"
            className="catalog-cta"
          >
            XEM TẤT CẢ DANH MỤC SẢN PHẨM
          </Link>
        </div>
      </section>

      {/* SẢN PHẨM LẤY TỪ API, GIỮ LAYOUT CŨ */}
      <section className="content-section">
        <SectionHeading
          title="Sản phẩm nổi bật trên trang chủ"
          description=" Các sản phẩm được hệ thống lựa chọn để hiển thị trên trang chủ, dựa trên dữ liệu bán hàng và xu hướng thời trang."
        />

        {loading &&
        recommendedProducts.length === 0 ? (
          <p className="home-loading-text">
            Đang tải sản phẩm...
          </p>
        ) : (
          <>
            <div className="home-featured-strip product-grid">
              {recommendedProducts
                .slice(0, 4)
                .map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}
            </div>

            <ProductBlock
              eyebrow="Gợi ý theo xu hướng"
              title="Gợi ý dành cho bạn"
              description="Những sản phẩm nổi bật được hệ thống lựa chọn để khách hàng khám phá nhanh."
              products={
                recommendedProducts
              }
            />

            <ProductBlock
              eyebrow="Các mẫu vừa lên kệ"
              title="Chọn nhanh item mới nhất"
              description="Các sản phẩm mới được cập nhật gần đây trên hệ thống."
              products={
                newestProducts
              }
            />

            <ProductBlock
              eyebrow="Những mẫu đang được mua nhiều"
              title="Sản phẩm bán chạy trong tuần"
              description="Những sản phẩm có lượng bán cao và đang được nhiều khách hàng quan tâm."
              products={
                bestSellerProducts
              }
            />

            <ProductBlock
              eyebrow="Deal nổi bật trong tuần"
              title="Mẫu sale đáng chú ý"
              description="Những sản phẩm đang có mức giảm giá tốt và đáng chú ý."
              products={
                saleProducts
              }
            />
          </>
        )}
      </section>

      {/* VENDOR GIỮ UI CŨ, DATA TỪ API */}
      <section className="content-section split-section">
        <div>
          <SectionHeading
            title="Khối vendor nhìn giống một marketplace thật"
            description="Các gian hàng đối tác được lấy trực tiếp từ dữ liệu backend."
          />
        </div>

        <div className="vendor-grid">
          {homeData.featuredVendors.map(
            vendor => (
              <article
                key={vendor.id}
                className="vendor-card"
              >
                {vendor.logoUrl && (
                  <img src={vendor.logoUrl} alt={vendor.name} />
                )}

                <div>
                  <h3>
                    {vendor.name}
                  </h3>

                  <p>
                    {vendor.city}
                  </p>
                </div>

                <strong>
                  ⭐ {vendor.rating ?? 0}
                </strong>

                <span>
                  {vendor.productCount ?? 0}
                  {' '}sản phẩm
                </span>
              </article>
            )
          )}
        </div>
      </section>

    </div>
  );
}
