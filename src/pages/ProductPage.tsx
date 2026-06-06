import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeCheck, ChevronLeft, ChevronRight, Heart, MessageCircle, Star, Truck } from 'lucide-react';
import { products, vendors } from '../data/catalog';
import { getAverageRating, getReviewsFor } from '../data/reviewsMock';

function formatPrice(value: number) {
  return new Intl.NumberFormat('vi-VN').format(value);
}

export function ProductPage() {
  const { id } = useParams();
  const product = products.find((item) => item.id === id) ?? products[0];
  const reviews = getReviewsFor(product.id);
  const vendor = vendors[0];
  const [activeTab, setActiveTab] = useState(0);
  const relatedProductsRef = useRef<HTMLDivElement | null>(null);
  const reviewCount = reviews.length;
  const averageRating = getAverageRating(product.id);
  const relatedProducts = useMemo(
    () =>
      products
        .filter((item) => item.id !== product.id)
        .map((item) => ({
          ...item,
          score:
            (item.segment === product.segment ? 3 : 0) +
            (item.category === product.category ? 2 : 0) +
            (Math.max(0, 5 - Math.abs(item.price - product.price) / 250000)),
        }))
        .sort((left, right) => right.score - left.score || right.rating - left.rating)
        .slice(0, 10),
    [product.id, product.price, product.category, product.segment],
  );
  const ratingDistribution = [5, 4, 3, 2, 1].map((rating) => {
    const count = reviews.filter((review) => review.rating === rating).length;
    const percent = reviewCount ? Math.round((count / reviewCount) * 100) : 0;
    return { rating, count, percent };
  });

  const tabItems = useMemo(
    () => [
      { label: 'Mô tả sản phẩm', index: 0 },
      { label: `Đánh giá (${reviewCount})`, index: 1 },
      { label: 'Vận chuyển', index: 2 },
    ],
    [reviewCount],
  );

  function scrollRelatedProducts(direction: 'left' | 'right') {
    const container = relatedProductsRef.current;
    if (!container) return;

    const distance = Math.min(container.clientWidth * 0.8, 920);
    container.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  }

  return (
    <div className="product-page-shell">
      <div className="product-detail">
        <div className="product-detail-media">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-detail-copy">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="detail-description">{product.description}</p>

          <div className="detail-meta">
            <span>
              <Star size={14} /> {product.rating}
            </span>
            <span>
              <Truck size={14} /> Free ship đơn từ 300K
            </span>
            <span>
              <BadgeCheck size={14} /> Shop xác minh
            </span>
          </div>

          <div className="detail-price">
            <strong>{formatPrice(product.price)}đ</strong>
            <span>{formatPrice(product.originalPrice)}đ</span>
          </div>

          <div className="option-box">
            <h3>Màu sắc</h3>
            <div className="option-list">
              {product.colors.map((color) => (
                <button key={color} className="option-chip">
                  {color}
                </button>
              ))}
            </div>
          </div>

          <div className="option-box">
            <h3>Kích thước</h3>
            <div className="option-list">
              {product.sizes.map((size) => (
                <button key={size} className="option-chip">
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="hero-actions">
            <button className="primary-button">Thêm vào giỏ</button>
            <button className="secondary-button">
              <Heart size={16} /> Yêu thích
            </button>
          </div>
        </div>
      </div>

      <div className="product-details-card-wrapper">
        <div className="product-details-card">
          <div className="product-tabs" role="tablist" aria-label="Product detail tabs">
            {tabItems.map((tab) => (
              <button
                key={tab.index}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.index}
                onClick={() => setActiveTab(tab.index)}
                className={`tab-btn ${activeTab === tab.index ? 'is-active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="product-tab-panels">
            {activeTab === 0 && (
              <section className="tab-panel-content product-description-panel">
                <p className="panel-lead">{product.description}</p>
                <div className="panel-grid">
                  <div className="info-card">
                    <h4>Thông tin sản phẩm</h4>
                    <div className="info-table">
                      <div className="info-row">
                        <span className="info-label">Danh mục</span>
                        <span className="info-value">{product.category}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Huy hiệu</span>
                        <span className="info-value">{product.badge}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Đã bán</span>
                        <span className="info-value">{product.sold}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Đánh giá</span>
                        <span className="info-value">{product.reviewCount ?? reviews.length} đánh giá</span>
                      </div>
                    </div>
                  </div>
                  <div className="info-card care-card">
                    <h4>Hướng dẫn bảo quản</h4>
                    <ul className="panel-tips">
                      <li>Giặt tay hoặc giặt máy ở nhiệt độ thường</li>
                      <li>Không sử dụng chất tẩy mạnh</li>
                      <li>Phơi nơi thoáng mát, tránh ánh nắng trực tiếp</li>
                      <li>Ủi ở nhiệt độ thấp nếu cần</li>
                    </ul>
                  </div>
                </div>
              </section>
            )}

            {activeTab === 1 && (
              <section className="tab-panel-content">
                <div className="review-summary-card">
                  <div className="review-summary-score">
                    <div className="review-summary-value">{averageRating.toFixed(1)}</div>
                    <div className="review-summary-stars" aria-label={`Average rating ${averageRating} out of 5`}>
                      {[...Array(5)].map((_, index) => (
                        <Star
                          key={index}
                          size={18}
                          className={index < Math.round(averageRating) ? 'star-icon active' : 'star-icon'}
                        />
                      ))}
                    </div>
                    <div className="review-summary-label">{reviewCount} đánh giá từ khách hàng</div>
                  </div>

                  <div className="review-summary-bars">
                    {ratingDistribution.map((item) => (
                      <div key={item.rating} className="review-summary-bar-row">
                        <span className="review-summary-bar-label">{item.rating} sao</span>
                        <div className="review-summary-bar-track">
                          <div className="review-summary-bar-fill" style={{ width: `${item.percent}%` }} />
                        </div>
                        <span className="review-summary-bar-count">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {reviews.length === 0 ? (
                  <div className="empty-state">Chưa có đánh giá nào</div>
                ) : (
                  <div className="reviews-list">
                    {reviews.map((review) => (
                      <article key={review.id} className="review-card">
                        <div className="review-card-head">
                          <div className="review-head-left">
                            <div className="review-avatar">{review.author.charAt(0)}</div>
                            <div className="review-meta-block">
                              <div className="review-author-row">
                                <span className="review-author">{review.author}</span>
                                <span className="review-date">{review.date}</span>
                              </div>
                              {review.title && <div className="review-title">{review.title}</div>}
                            </div>
                          </div>
                          <div className="review-stars" aria-label={`Rated ${review.rating} out of 5`}>
                            {[...Array(5)].map((_, index) => (
                              <Star key={index} size={16} className={index < review.rating ? 'star-icon active' : 'star-icon'} />
                            ))}
                          </div>
                        </div>

                        {review.images && review.images.length > 0 && (
                          <div className="review-image-strip">
                            {review.images.map((image, index) => (
                              <img
                                key={index}
                                src={image}
                                alt={`${review.author} review ${index + 1}`}
                                className="review-image"
                              />
                            ))}
                          </div>
                        )}

                        <p className="review-body">{review.body}</p>

                        <div className="review-actions">
                          <button type="button" className="review-helpful-btn">
                            <MessageCircle size={14} /> Hữu ích{review.helpfulCount ? ` (${review.helpfulCount})` : ''}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {activeTab === 2 && (
              <section className="tab-panel-content shipping-panel">
                <div className="shipping-grid">
                  <div className="shipping-row shipping-compact">
                    <Truck size={20} className="shipping-icon shipping-icon-blue" />
                    <div>
                      <h4>Giao hàng tiêu chuẩn</h4>
                      <p>2-3 ngày làm việc</p>
                      <span>{product.shippingNote ?? 'Tính theo nhà vận chuyển'}</span>
                    </div>
                  </div>
                  <div className="shipping-row shipping-compact">
                    <BadgeCheck size={20} className="shipping-icon shipping-icon-green" />
                    <div>
                      <h4>Đổi trả</h4>
                      <p>7 ngày miễn phí</p>
                      <span>{product.returnNote ?? 'Đổi trả trong 7 ngày nếu sản phẩm lỗi'}</span>
                    </div>
                  </div>
                  <div className="shipping-row shipping-compact">
                    <div className="shipping-icon shipping-icon-orange">📍</div>
                    <div>
                      <h4>Giao từ</h4>
                      <p>{vendor.city}</p>
                      <span>Shop đối tác chính hãng</span>
                    </div>
                  </div>
                </div>
              </section>
            )}

            <section className="related-products-section">
              <div className="related-products-head">
                <div>
                  <p className="related-products-eyebrow">Gợi ý thêm</p>
                  <h3>Sản phẩm liên quan</h3>
                </div>
                <div className="related-products-head-actions">
                  <p className="related-products-note">Ưu tiên cùng danh mục, cùng segment và mức giá gần với sản phẩm đang xem.</p>
                  <div className="related-products-nav">
                    <button
                      type="button"
                      className="related-products-nav-btn"
                      aria-label="Cuộn sang trái"
                      onClick={() => scrollRelatedProducts('left')}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      className="related-products-nav-btn"
                      aria-label="Cuộn sang phải"
                      onClick={() => scrollRelatedProducts('right')}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </div>

              <div ref={relatedProductsRef} className="related-products-scroll" aria-label="Danh sách sản phẩm liên quan">
                {relatedProducts.map((item) => (
                  <Link key={item.id} to={`/product/${item.id}`} className="related-product-card">
                    <div className="related-product-media">
                      <img src={item.image} alt={item.name} />
                      <span className="related-product-badge">{item.badge}</span>
                    </div>
                    <div className="related-product-body">
                      <p>{item.category}</p>
                      <h4>{item.name}</h4>
                      <div className="related-product-meta">
                        <span className="related-product-rating">
                          <Star size={14} /> {item.rating}
                        </span>
                        <span>{item.sold}+ đã bán</span>
                      </div>
                      <div className="related-product-price">
                        <strong>{formatPrice(item.price)}đ</strong>
                        <span>{formatPrice(item.originalPrice)}đ</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
