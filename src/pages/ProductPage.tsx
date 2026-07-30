import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent
} from 'react';

import {
  Link,
  useNavigate,
  useParams
} from 'react-router-dom';

import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  ShoppingCart,
  Star,
  Truck
} from 'lucide-react';

import {
  ImageWithFallback
} from '../components/ImageWithFallback';

import {
  ApiError
} from '../lib/apiClient';

import {
  getCatalog,
  createProductReview,
  getProductDetail,
  getProductReviews,
  type ProductDetailView,
  type ProductReviewsResult
} from '../lib/catalogApi';

import {
  addCartItem
} from '../lib/cartApi';

import {
  useAuth
} from '../contexts/AuthContext';

import {
  useToast
} from '../contexts/ToastContext';
import {
  useFavorites
} from '../contexts/FavoritesContext';

import type {
  Product
} from '../data/catalog';

const formatPrice = (
  value: number
) =>
  new Intl.NumberFormat(
    'vi-VN'
  ).format(value);

const emptyReviews = (
  productId = ''
): ProductReviewsResult => ({
  productId,

  summary: {
    averageRating:
      0,

    totalReviews:
      0,

    ratingDistribution: {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0
    }
  },

  items:
    []
});

export function ProductPage() {
  const {
    id
  } = useParams();

  const navigate =
    useNavigate();

  const {
    isAuthenticated,
    isLoading:
      isAuthLoading
  } = useAuth();

  const {
    showToast
  } = useToast();
  const {
    isFavorite,
    toggleFavorite
  } = useFavorites();

  const [
    product,
    setProduct
  ] = useState<
    ProductDetailView | null
  >(null);

  const [
    reviews,
    setReviews
  ] = useState<
    ProductReviewsResult
  >(
    emptyReviews(id)
  );

  const [
    related,
    setRelated
  ] = useState<Product[]>(
    []
  );

  const [
    activeTab,
    setActiveTab
  ] = useState(0);

  const [
    activeImage,
    setActiveImage
  ] = useState('');

  const [
    variantId,
    setVariantId
  ] = useState('');

  const [
    quantity,
    setQuantity
  ] = useState(1);

  const [
    isAddingToCart,
    setIsAddingToCart
  ] = useState(false);

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    error,
    setError
  ] = useState<
    string | null
  >(null);

  const [
    reviewError,
    setReviewError
  ] = useState<
    string | null
  >(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewBody, setReviewBody] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const [
    reloadKey,
    setReloadKey
  ] = useState(0);

  const relatedRef =
    useRef<
      HTMLDivElement | null
    >(null);

  useEffect(() => {
    let active =
      true;

    if (!id) {
      setLoading(false);

      setError(
        'Thiếu mã sản phẩm.'
      );

      return;
    }

    setLoading(true);
    setError(null);
    setReviewError(null);
    setProduct(null);

    setReviews(
      emptyReviews(id)
    );

    setRelated([]);

    (async () => {
      try {
        const detail =
          await getProductDetail(
            id
          );

        if (!active) {
          return;
        }

        setProduct(
          detail
        );

        setActiveImage(
          detail.images[0] ||
          detail.image
        );

        setVariantId(
          detail.variants[0]?.id ||
          ''
        );

        setQuantity(1);

        const [
          reviewResult,
          catalogResult
        ] =
          await Promise.allSettled([
            getProductReviews(
              id,
              10
            ),

            getCatalog({
              page:
                1,

              pageSize:
                30,

              segment:
                detail.segment,

              sort:
                'newest'
            })
          ]);

        if (!active) {
          return;
        }

        if (
          reviewResult.status ===
          'fulfilled'
        ) {
          setReviews(
            reviewResult.value
          );
        }
        else {
          setReviewError(
            reviewResult.reason instanceof
            ApiError
              ? reviewResult.reason.message
              : 'Không thể tải đánh giá.'
          );
        }

        if (
          catalogResult.status ===
          'fulfilled'
        ) {
          setRelated(
            catalogResult
              .value
              .items
              .filter(
                item =>
                  item.id !==
                  detail.id
              )
              .slice(
                0,
                10
              )
          );
        }
      }
      catch (requestError) {
        if (active) {
          setError(
            requestError instanceof
            ApiError
              ? requestError.message
              : 'Không thể tải thông tin sản phẩm.'
          );
        }
      }
      finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active =
        false;
    };
  }, [
    id,
    reloadKey
  ]);

  const variant =
    useMemo(
      () =>
        product
          ?.variants
          .find(
            item =>
              item.id ===
              variantId
          ) ||
        product
          ?.variants[0] ||
        null,

      [
        product,
        variantId
      ]
    );

  const price =
    variant?.price ||
    product?.price ||
    0;

  const originalPrice =
    variant?.originalPrice ||
    product?.originalPrice ||
    price;

  const averageRating =
    reviews
      .summary
      .averageRating ||
    product?.rating ||
    0;

  const reviewCount =
    reviews
      .summary
      .totalReviews;

  const distribution =
    [
      5,
      4,
      3,
      2,
      1
    ].map(
      rating => {
        const count =
          reviews
            .summary
            .ratingDistribution[
              rating as
                1 | 2 | 3 | 4 | 5
            ] ||
          0;

        return {
          rating,
          count,

          percent:
            reviewCount
              ? Math.round(
                  count /
                  reviewCount *
                  100
                )
              : 0
        };
      }
    );

  const tabs = [
    {
      index:
        0,

      label:
        'Mô tả sản phẩm'
    },

    {
      index:
        1,

      label:
        `Đánh giá (${reviewCount})`
    },

    {
      index:
        2,

      label:
        'Vận chuyển'
    }
  ];

  function scrollRelated(
    direction:
      'left' | 'right'
  ) {
    const element =
      relatedRef.current;

    if (!element) {
      return;
    }

    const distance =
      Math.min(
        element.clientWidth *
        0.8,
        920
      );

    element.scrollBy({
      left:
        direction === 'left'
          ? -distance
          : distance,

      behavior:
        'smooth'
    });
  }

  async function handleAddToCart() {
    if (
      isAddingToCart ||
      isAuthLoading
    ) {
      return;
    }

    if (!product) {
      showToast(
        'Không tìm thấy thông tin sản phẩm.'
      );

      return;
    }

    if (!isAuthenticated) {
      showToast(
        'Vui lòng đăng nhập để thêm sản phẩm vào giỏ.'
      );

      navigate(
        '/login'
      );

      return;
    }

    if (!variant?.id) {
      showToast(
        'Vui lòng chọn phiên bản sản phẩm.'
      );

      return;
    }

    if (
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      showToast(
        'Số lượng sản phẩm không hợp lệ.'
      );

      return;
    }

    setIsAddingToCart(true);

    try {
      const updatedCart =
        await addCartItem({
          variantId:
            variant.id,

          quantity
        });

      window.dispatchEvent(
        new CustomEvent(
          'cart:updated',
          {
            detail: {
              totalQuantity:
                updatedCart
                  .summary
                  .totalQuantity
            }
          }
        )
      );

      showToast(
        `Đã thêm ${quantity} ${product.name} vào giỏ hàng.`
      );
    }
    catch (requestError) {
      showToast(
        requestError instanceof
          ApiError
          ? requestError.message
          : 'Không thể thêm sản phẩm vào giỏ hàng.'
      );
    }
    finally {
      setIsAddingToCart(false);
    }
  }

  async function handleSubmitReview(event: FormEvent) {
    event.preventDefault();
    if (!id || isSubmittingReview) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/product/${id}` } });
      return;
    }
    setIsSubmittingReview(true);
    setReviewError(null);
    try {
      await createProductReview(id, {
        rating: reviewRating,
        body: reviewBody
      });
      setReviewBody('');
      setReviews(await getProductReviews(id));
      showToast('Đánh giá đã được gửi');
    } catch (caught) {
      setReviewError(caught instanceof Error ? caught.message : 'Không thể gửi đánh giá.');
    } finally {
      setIsSubmittingReview(false);
    }
  }
  if (loading) {
    return (
      <div className="product-page-shell">
        <div className="empty-state">
          Đang tải sản phẩm và đánh giá từ API...
        </div>
      </div>
    );
  }

  if (
    error ||
    !product
  ) {
    return (
      <div className="product-page-shell">
        <div className="empty-state">
          <p>
            {error ||
              'Không tìm thấy sản phẩm.'
            }
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="primary-button"
              onClick={() =>
                setReloadKey(
                  value =>
                    value + 1
                )
              }
            >
              Tải lại
            </button>

            <Link
              to="/catalog"
              className="secondary-button"
            >
              Quay lại Catalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="product-page-shell">
      <div className="product-detail">
        <div className="product-detail-media">
          <ImageWithFallback
            src={
              activeImage ||
              product.image
            }
            fallbackSrc="/logo.png"
            alt={product.name}
          />

          {product.images.length > 1 && (
            <div className="review-image-strip">
              {product.images.map(
                image => (
                  <button
                    type="button"
                    key={image}
                    className="option-chip"
                    onClick={() =>
                      setActiveImage(
                        image
                      )
                    }
                  >
                    <ImageWithFallback
                      src={image}
                      fallbackSrc="/logo.png"
                      alt={product.name}
                      className="review-image"
                    />
                  </button>
                )
              )}
            </div>
          )}
        </div>

        <div className="product-detail-copy">
          <p className="eyebrow">
            {product.category}
          </p>

          <h1>
            {product.name}
          </h1>

          <p className="detail-description">
            {product.description}
          </p>

          <div className="detail-meta">
            <span>
              <Star size={14} />
              {' '}
              {averageRating.toFixed(1)}
            </span>

            <span>
              <Truck size={14} />
              {' '}
              Free ship đơn từ 300K
            </span>

            <span>
              <BadgeCheck size={14} />
              {' '}
              {product.vendor?.name ||
                'Shop xác minh'
              }
            </span>
          </div>

          <div className="detail-price">
            <strong>
              {formatPrice(
                price
              )}đ
            </strong>

            {originalPrice > price && (
              <span>
                {formatPrice(
                  originalPrice
                )}đ
              </span>
            )}
          </div>

          {product.variants.length > 0 && (
            <div className="option-box">
              <h3>
                Phiên bản
              </h3>

              <div className="option-list">
                {product.variants.map(
                  item => (
                    <button
                      type="button"
                      key={item.id}
                      className={
                        variant?.id ===
                        item.id
                          ? 'option-chip active'
                          : 'option-chip'
                      }
                      onClick={() =>
                        setVariantId(
                          item.id
                        )
                      }
                    >
                      {item.label}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          <div className="option-box">
            <h3>
              Kích thước
            </h3>

            <div className="option-list">
              {product.sizes.map(
                size => (
                  <button
                    type="button"
                    key={size}
                    className="option-chip"
                  >
                    {size}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="product-purchase-row">
            <div className="product-quantity-picker">
              <span>
                Số lượng
              </span>

              <div className="product-quantity-control">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  disabled={
                    quantity <= 1 ||
                    isAddingToCart
                  }
                  onClick={() =>
                    setQuantity(
                      current =>
                        Math.max(
                          1,
                          current - 1
                        )
                    )
                  }
                >
                  −
                </button>

                <strong>
                  {quantity}
                </strong>

                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  disabled={
                    quantity >= 99 ||
                    isAddingToCart
                  }
                  onClick={() =>
                    setQuantity(
                      current =>
                        Math.min(
                          99,
                          current + 1
                        )
                    )
                  }
                >
                  +
                </button>
              </div>
            </div>

            <div className="product-selected-variant">
              <span>
                Đang chọn
              </span>

              <strong>
                {variant?.label ||
                  'Chưa chọn phiên bản'
                }
              </strong>

              {variant?.sku && (
                <small>
                  SKU:
                  {' '}
                  {variant.sku}
                </small>
              )}
            </div>
          </div>
          <div className="hero-actions">
            <button
              type="button"
              className="primary-button"
              disabled={
                isAddingToCart ||
                isAuthLoading ||
                !variant
              }
              onClick={handleAddToCart}
            >
              <ShoppingCart size={16} />
              {' '}
              {isAddingToCart
                ? 'Đang thêm...'
                : 'Thêm vào giỏ'
              }
            </button>

            <button
              type="button"
              className="secondary-button"
              aria-pressed={isFavorite(product.id)}
              onClick={async () => {
                if (!isAuthenticated) {
                  navigate('/login', { state: { from: `/product/${product.id}` } });
                  return;
                }
                try {
                  const adding = !isFavorite(product.id);
                  await toggleFavorite(product.id);
                  showToast(adding ? 'Đã thêm vào Yêu thích' : 'Đã xóa khỏi Yêu thích');
                } catch (caught) {
                  showToast(caught instanceof Error ? caught.message : 'Không thể cập nhật Yêu thích');
                }
              }}
            >
              <Heart size={16} />
              {' '}
              Yêu thích
            </button>
          </div>
        </div>
      </div>

      <div className="product-details-card-wrapper">
        <div className="product-details-card">
          <div
            className="product-tabs"
            role="tablist"
            aria-label="Product detail tabs"
          >
            {tabs.map(
              tab => (
                <button
                  key={tab.index}
                  type="button"
                  role="tab"
                  aria-selected={
                    activeTab ===
                    tab.index
                  }
                  onClick={() =>
                    setActiveTab(
                      tab.index
                    )
                  }
                  className={
                    `tab-btn ${
                      activeTab ===
                      tab.index
                        ? 'is-active'
                        : ''
                    }`
                  }
                >
                  {tab.label}
                </button>
              )
            )}
          </div>

          <div className="product-tab-panels">
            {activeTab === 0 && (
              <section className="tab-panel-content product-description-panel">
                <p className="panel-lead">
                  {product.description}
                </p>

                <div className="panel-grid">
                  <div className="info-card">
                    <h4>
                      Thông tin sản phẩm
                    </h4>

                    <div className="info-table">
                      <div className="info-row">
                        <span className="info-label">
                          Danh mục
                        </span>

                        <span className="info-value">
                          {product.category}
                        </span>
                      </div>

                      <div className="info-row">
                        <span className="info-label">
                          Thương hiệu
                        </span>

                        <span className="info-value">
                          {product.brand?.name ||
                            'ZanyShop'
                          }
                        </span>
                      </div>

                      <div className="info-row">
                        <span className="info-label">
                          Cửa hàng
                        </span>

                        <span className="info-value">
                          {product.vendor?.name ||
                            'ZanyShop'
                          }
                        </span>
                      </div>

                      <div className="info-row">
                        <span className="info-label">
                          Đã bán
                        </span>

                        <span className="info-value">
                          {product.sold}
                        </span>
                      </div>

                      <div className="info-row">
                        <span className="info-label">
                          Đánh giá
                        </span>

                        <span className="info-value">
                          {reviewCount} đánh giá
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="info-card care-card">
                    <h4>
                      Hướng dẫn bảo quản
                    </h4>

                    <ul className="panel-tips">
                      <li>
                        Giặt tay hoặc giặt máy ở nhiệt độ thường
                      </li>

                      <li>
                        Không sử dụng chất tẩy mạnh
                      </li>

                      <li>
                        Phơi nơi thoáng mát, tránh ánh nắng trực tiếp
                      </li>

                      <li>
                        Ủi ở nhiệt độ thấp nếu cần
                      </li>
                    </ul>
                  </div>
                </div>
              </section>
            )}

            {activeTab === 1 && (
              <section className="tab-panel-content">
                <form className="commerce-panel" onSubmit={handleSubmitReview}>
                  <h3>Viết đánh giá</h3>
                  <label>
                    Số sao
                    <select
                      value={reviewRating}
                      onChange={(event) => setReviewRating(Number(event.target.value))}
                    >
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <option key={rating} value={rating}>{rating} sao</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Nội dung
                    <textarea
                      required
                      minLength={3}
                      maxLength={2000}
                      value={reviewBody}
                      onChange={(event) => setReviewBody(event.target.value)}
                    />
                  </label>
                  <button
                    type="submit"
                    className="primary-button"
                    disabled={isSubmittingReview}
                  >
                    {isSubmittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                  </button>
                </form>
                <div className="review-summary-card">
                  <div className="review-summary-score">
                    <div className="review-summary-value">
                      {averageRating.toFixed(1)}
                    </div>

                    <div
                      className="review-summary-stars"
                      aria-label={
                        `Average rating ${averageRating} out of 5`
                      }
                    >
                      {[...Array(5)].map(
                        (
                          _,
                          index
                        ) => (
                          <Star
                            key={index}
                            size={18}
                            className={
                              index <
                              Math.round(
                                averageRating
                              )
                                ? 'star-icon active'
                                : 'star-icon'
                            }
                          />
                        )
                      )}
                    </div>

                    <div className="review-summary-label">
                      {reviewCount} đánh giá từ khách hàng
                    </div>
                  </div>

                  <div className="review-summary-bars">
                    {distribution.map(
                      item => (
                        <div
                          key={item.rating}
                          className="review-summary-bar-row"
                        >
                          <span className="review-summary-bar-label">
                            {item.rating} sao
                          </span>

                          <div className="review-summary-bar-track">
                            <div
                              className="review-summary-bar-fill"
                              style={{
                                width:
                                  `${item.percent}%`
                              }}
                            />
                          </div>

                          <span className="review-summary-bar-count">
                            {item.count}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {reviewError ? (
                  <div className="empty-state">
                    {reviewError}
                  </div>
                ) : reviews.items.length === 0 ? (
                  <div className="empty-state">
                    Chưa có đánh giá nào
                  </div>
                ) : (
                  <div className="reviews-list">
                    {reviews.items.map(
                      review => (
                        <article
                          key={review.id}
                          className="review-card"
                        >
                          <div className="review-card-head">
                            <div className="review-head-left">
                              <div className="review-avatar">
                                {review.author.charAt(0)}
                              </div>

                              <div className="review-meta-block">
                                <div className="review-author-row">
                                  <span className="review-author">
                                    {review.author}
                                  </span>

                                  <span className="review-date">
                                    {review.date}
                                  </span>
                                </div>

                                {review.title && (
                                  <div className="review-title">
                                    {review.title}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="review-stars">
                              {[...Array(5)].map(
                                (
                                  _,
                                  index
                                ) => (
                                  <Star
                                    key={index}
                                    size={16}
                                    className={
                                      index <
                                      review.rating
                                        ? 'star-icon active'
                                        : 'star-icon'
                                    }
                                  />
                                )
                              )}
                            </div>
                          </div>

                          {review.images &&
                            review.images.length > 0 && (
                            <div className="review-image-strip">
                              {review.images.map(
                                (
                                  image,
                                  index
                                ) => (
                                  <ImageWithFallback
                                    key={image}
                                    src={image}
                                    fallbackSrc="/logo.png"
                                    alt={`${review.author} review ${index + 1}`}
                                    className="review-image"
                                  />
                                )
                              )}
                            </div>
                          )}

                          <p className="review-body">
                            {review.body}
                          </p>

                          <div className="review-actions">
                            <button
                              type="button"
                              className="review-helpful-btn"
                            >
                              <MessageCircle size={14} />
                              {' '}
                              Hữu ích
                              {review.helpfulCount
                                ? ` (${review.helpfulCount})`
                                : ''
                              }
                            </button>
                          </div>
                        </article>
                      )
                    )}
                  </div>
                )}
              </section>
            )}

            {activeTab === 2 && (
              <section className="tab-panel-content shipping-panel">
                <div className="shipping-grid">
                  <div className="shipping-row shipping-compact">
                    <Truck
                      size={20}
                      className="shipping-icon shipping-icon-blue"
                    />

                    <div>
                      <h4>
                        Giao hàng tiêu chuẩn
                      </h4>

                      <p>
                        2-3 ngày làm việc
                      </p>

                      <span>
                        {product.shippingNote}
                      </span>
                    </div>
                  </div>

                  <div className="shipping-row shipping-compact">
                    <BadgeCheck
                      size={20}
                      className="shipping-icon shipping-icon-green"
                    />

                    <div>
                      <h4>
                        Đổi trả
                      </h4>

                      <p>
                        7 ngày miễn phí
                      </p>

                      <span>
                        {product.returnNote}
                      </span>
                    </div>
                  </div>

                  <div className="shipping-row shipping-compact">
                    <div className="shipping-icon shipping-icon-orange">
                      📍
                    </div>

                    <div>
                      <h4>
                        Giao từ
                      </h4>

                      <p>
                        {product.vendor?.city ||
                          'Việt Nam'
                        }
                      </p>

                      <span>
                        {product.vendor?.name ||
                          'Shop đối tác chính hãng'
                        }
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {related.length > 0 && (
              <section className="related-products-section">
                <div className="related-products-head">
                  <div>
                    <p className="related-products-eyebrow">
                      Gợi ý thêm
                    </p>

                    <h3>
                      Sản phẩm liên quan
                    </h3>
                  </div>

                  <div className="related-products-head-actions">
                    <p className="related-products-note">
                      Sản phẩm cùng phân khúc được tải từ Catalog API.
                    </p>

                    <div className="related-products-nav">
                      <button
                        type="button"
                        className="related-products-nav-btn"
                        onClick={() =>
                          scrollRelated(
                            'left'
                          )
                        }
                      >
                        <ChevronLeft size={16} />
                      </button>

                      <button
                        type="button"
                        className="related-products-nav-btn"
                        onClick={() =>
                          scrollRelated(
                            'right'
                          )
                        }
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                <div
                  ref={relatedRef}
                  className="related-products-scroll"
                >
                  {related.map(
                    item => (
                      <Link
                        key={item.id}
                        to={`/product/${item.id}`}
                        className="related-product-card"
                      >
                        <div className="related-product-media">
                          <ImageWithFallback
                            src={item.image}
                            fallbackSrc="/logo.png"
                            alt={item.name}
                          />

                          <span className="related-product-badge">
                            {item.badge}
                          </span>
                        </div>

                        <div className="related-product-body">
                          <p>
                            {item.category}
                          </p>

                          <h4>
                            {item.name}
                          </h4>

                          <div className="related-product-meta">
                            <span className="related-product-rating">
                              <Star size={14} />
                              {' '}
                              {item.rating.toFixed(1)}
                            </span>

                            <span>
                              {item.sold}+ đã bán
                            </span>
                          </div>

                          <div className="related-product-price">
                            <strong>
                              {formatPrice(
                                item.price
                              )}đ
                            </strong>

                            {item.originalPrice >
                              item.price && (
                              <span>
                                {formatPrice(
                                  item.originalPrice
                                )}đ
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    )
                  )}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductPage;
