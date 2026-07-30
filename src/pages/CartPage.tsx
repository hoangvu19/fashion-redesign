import {
  useEffect,
  useState
} from 'react';

import {
  Link,
  useNavigate
} from 'react-router-dom';

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  LogIn,
  Minus,
  Plus,
  PackageOpen,
  RefreshCw,
  ShoppingBag,
  Store,
  Trash2,
  Truck
} from 'lucide-react';

import {
  ApiError,
  getAccessToken
} from '../lib/apiClient';

import {
  getCurrentCart,
  removeCartItem,
  updateCartItemQuantity
} from '../lib/cartApi';

import type {
  CartItem,
  CurrentCart
} from '../lib/cartApi';

import {
  useToast
} from '../contexts/ToastContext';

function formatMoney(
  value: number
): string {
  return new Intl.NumberFormat(
    'vi-VN'
  ).format(
    Number(value || 0)
  );
}

function formatDateTime(
  value: string | null
): string {
  if (!value) {
    return 'Chưa cập nhật';
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return 'Chưa cập nhật';
  }

  return new Intl.DateTimeFormat(
    'vi-VN',
    {
      dateStyle:
        'short',

      timeStyle:
        'short'
    }
  ).format(date);
}

export function CartPage() {
  const navigate =
    useNavigate();

  const {
    showToast
  } = useToast();

  const [
    cart,
    setCart
  ] = useState<CurrentCart | null>(
    null
  );

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    error,
    setError
  ] = useState('');

  const [
    requiresLogin,
    setRequiresLogin
  ] = useState(false);

  const [
    removingItemId,
    setRemovingItemId
  ] = useState<string | null>(
    null
  );

  const [
    updatingItemId,
    setUpdatingItemId
  ] = useState<string | null>(
    null
  );

  const [
    reloadKey,
    setReloadKey
  ] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadCart() {
      const token =
        getAccessToken();

      if (!token) {
        if (active) {
          setCart(null);
          setError('');
          setRequiresLogin(true);
          setLoading(false);
        }

        return;
      }

      try {
        setLoading(true);
        setError('');
        setRequiresLogin(false);

        const result =
          await getCurrentCart();

        if (!active) {
          return;
        }

        setCart(result);

        window.dispatchEvent(
          new CustomEvent(
            'cart:updated',
            {
              detail: {
                totalQuantity:
                  result.summary.totalQuantity
              }
            }
          )
        );
      }
      catch (requestError) {
        if (!active) {
          return;
        }

        setError(
          requestError instanceof
            ApiError
            ? requestError.message
            : 'Không thể tải giỏ hàng.'
        );
      }
      finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadCart();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  async function handleUpdateQuantity(
    item: CartItem,
    nextQuantity: number
  ) {
    if (
      removingItemId ||
      updatingItemId ||
      nextQuantity < 1 ||
      nextQuantity === item.quantity
    ) {
      return;
    }

    setUpdatingItemId(
      item.id
    );

    try {
      const updatedCart =
        await updateCartItemQuantity(
          item.id,
          nextQuantity
        );

      setCart(
        updatedCart
      );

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
    }
    catch (requestError) {
      showToast(
        requestError instanceof
          ApiError
          ? requestError.message
          : 'Không thể cập nhật số lượng sản phẩm.'
      );
    }
    finally {
      setUpdatingItemId(
        null
      );
    }
  }
  async function handleRemoveItem(
    item: CartItem
  ) {
    if (removingItemId) {
      return;
    }

    setRemovingItemId(
      item.id
    );

    try {
      const updatedCart =
        await removeCartItem(
          item.id
        );

      setCart(
        updatedCart
      );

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
        `Đã gỡ ${item.product.name} khỏi giỏ hàng.`
      );
    }
    catch (requestError) {
      showToast(
        requestError instanceof
          ApiError
          ? requestError.message
          : 'Không thể gỡ sản phẩm khỏi giỏ hàng.'
      );
    }
    finally {
      setRemovingItemId(
        null
      );
    }
  }

  if (loading) {
    return (
      <section className="zc-cart-page">
        <div className="zc-cart-state">
          <RefreshCw
            className="zc-cart-spin"
            size={32}
          />

          <h1>
            Đang tải giỏ hàng
          </h1>

          <p>
            Đang đồng bộ dữ liệu mới nhất
            từ tài khoản của bạn.
          </p>
        </div>
      </section>
    );
  }

  if (requiresLogin) {
    return (
      <section className="zc-cart-page">
        <div className="zc-cart-state">
          <div className="zc-cart-state-icon">
            <LogIn size={32} />
          </div>

          <h1>
            Đăng nhập để xem giỏ hàng
          </h1>

          <p>
            Giỏ hàng của bạn được lưu theo
            tài khoản đăng nhập.
          </p>

          <div className="zc-cart-state-actions">
            <Link
              to="/login"
              className="zc-cart-primary-link"
            >
              Đăng nhập
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/catalog"
              className="zc-cart-secondary-link"
            >
              Xem sản phẩm
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="zc-cart-page">
        <div className="zc-cart-state">
          <div className="zc-cart-state-icon zc-cart-error-icon">
            <AlertTriangle size={32} />
          </div>

          <h1>
            Không thể tải giỏ hàng
          </h1>

          <p>
            {error}
          </p>

          <button
            type="button"
            className="zc-cart-primary-link"
            onClick={() =>
              setReloadKey(
                current =>
                  current + 1
              )
            }
          >
            <RefreshCw size={16} />
            Thử lại
          </button>
        </div>
      </section>
    );
  }

  if (
    !cart ||
    cart.items.length === 0
  ) {
    return (
      <section className="zc-cart-page">
        <header className="zc-cart-header">
          <div>
            <div className="zc-cart-eyebrow">
              <ShoppingBag size={15} />
              Giỏ hàng của tôi
            </div>

            <h1>
              Giỏ hàng
            </h1>
          </div>
        </header>

        <div className="zc-cart-state">
          <div className="zc-cart-state-icon">
            <PackageOpen size={40} />
          </div>

          <h2>
            Giỏ hàng đang trống
          </h2>

          <p>
            Hãy chọn sản phẩm phù hợp và thêm
            vào giỏ hàng.
          </p>

          <Link
            to="/catalog"
            className="zc-cart-primary-link"
          >
            Khám phá sản phẩm
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    );
  }

  const hasUnavailableItems =
    cart.summary
      .unavailableItemCount > 0;

  return (
    <section className="zc-cart-page">
      <header className="zc-cart-header">
        <div>
          <div className="zc-cart-eyebrow">
            <ShoppingBag size={15} />
            Giỏ hàng của tôi
          </div>

          <h1>
            Giỏ hàng
          </h1>

          <p>
            <strong>
              {cart.summary.itemCount}
            </strong>
            {' '}
            loại sản phẩm
            {' · '}
            <strong>
              {cart.summary.totalQuantity}
            </strong>
            {' '}
            món
            {' · '}
            Cập nhật
            {' '}
            {formatDateTime(
              cart.updatedAt
            )}
          </p>
        </div>

        <button
          type="button"
          className="zc-cart-refresh"
          onClick={() =>
            setReloadKey(
              current =>
                current + 1
            )
          }
        >
          <RefreshCw size={16} />
          Làm mới
        </button>
      </header>

      {hasUnavailableItems && (
        <div className="zc-cart-warning">
          <AlertTriangle size={19} />

          <div>
            <strong>
              Có sản phẩm chưa thể mua
            </strong>

            <p>
              Kiểm tra lại tồn kho trước khi
              thanh toán.
            </p>
          </div>
        </div>
      )}

      <div className="zc-cart-layout">
        <main className="zc-cart-items">
          {cart.items.map(
            item => {
              const isRemoving =
                removingItemId ===
                item.id;

              const isUpdating =
                updatingItemId ===
                item.id;

              const hasDiscount =
                item.originalPrice !==
                  null &&
                item.originalPrice >
                  item.price;

              return (
                <article
                  key={item.id}
                  className={[
                    'zc-cart-card',

                    item.availability
                      .isPurchasable
                        ? ''
                        : 'zc-cart-card-disabled'
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <button
                    type="button"
                    className="zc-cart-remove"
                    disabled={
                      Boolean(
                        removingItemId ||
                        updatingItemId
                      )
                    }
                    aria-label={
                      `Gỡ ${item.product.name} khỏi giỏ hàng`
                    }
                    title="Gỡ khỏi giỏ hàng"
                    onClick={() =>
                      void handleRemoveItem(
                        item
                      )
                    }
                  >
                    {isRemoving
                      ? (
                        <LoaderCircle
                          size={18}
                          className="zc-cart-spin"
                        />
                      )
                      : (
                        <Trash2 size={18} />
                      )
                    }
                  </button>

                  <Link
                    to={
                      `/product/${item.product.id}`
                    }
                    className="zc-cart-image-link"
                  >
                    <img
                      src={
                        item.product.imageUrl ||
                        '/logo.png'
                      }
                      alt={item.product.name}
                      className="zc-cart-image"
                      onError={event => {
                        event.currentTarget.src =
                          '/logo.png';
                      }}
                    />
                  </Link>

                  <div className="zc-cart-content">
                    <div className="zc-cart-vendor">
                      <Store size={14} />
                      {item.vendor.name}
                    </div>

                    <Link
                      to={
                        `/product/${item.product.id}`
                      }
                      className="zc-cart-name"
                    >
                      {item.product.name}
                    </Link>

                    <div className="zc-cart-tags">
                      <span>
                        {item.variant.label ||
                          'Mặc định'}
                      </span>

                      {item.variant.sku && (
                        <span>
                          SKU:
                          {' '}
                          {item.variant.sku}
                        </span>
                      )}
                    </div>

                    <div className="zc-cart-stock">
                      <Truck size={14} />

                      Còn
                      {' '}
                      {item.availability
                        .availableStock}
                      {' '}
                      sản phẩm
                    </div>

                    <div className="zc-cart-card-footer">
                      <div className="zc-cart-price">
                        <strong>
                          {formatMoney(
                            item.price
                          )}
                          đ
                        </strong>

                        {hasDiscount && (
                          <span>
                            {formatMoney(
                              item.originalPrice ||
                              0
                            )}
                            đ
                          </span>
                        )}
                      </div>

                      <div className="zc-cart-quantity">
                        <span>
                          Số lượng
                        </span>

                        <div className="zc-cart-quantity-control">
                          <button
                            type="button"
                            aria-label="Giảm số lượng"
                            disabled={
                              item.quantity <= 1 ||
                              Boolean(
                                removingItemId ||
                                updatingItemId
                              )
                            }
                            onClick={() =>
                              void handleUpdateQuantity(
                                item,
                                item.quantity - 1
                              )
                            }
                          >
                            <Minus size={14} />
                          </button>

                          <strong>
                            {isUpdating
                              ? (
                                <LoaderCircle
                                  size={15}
                                  className="zc-cart-spin"
                                />
                              )
                              : item.quantity
                            }
                          </strong>

                          <button
                            type="button"
                            aria-label="Tăng số lượng"
                            disabled={
                              item.quantity >=
                                item.availability.availableStock ||
                              Boolean(
                                removingItemId ||
                                updatingItemId
                              )
                            }
                            onClick={() =>
                              void handleUpdateQuantity(
                                item,
                                item.quantity + 1
                              )
                            }
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="zc-cart-line-total">
                        <span>
                          Thành tiền
                        </span>

                        <strong>
                          {formatMoney(
                            item.lineTotal
                          )}
                          đ
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div
                    className={
                      item.availability
                        .isPurchasable
                        ? 'zc-cart-status zc-cart-status-ok'
                        : 'zc-cart-status zc-cart-status-error'
                    }
                  >
                    {item.availability
                      .isPurchasable
                      ? (
                        <>
                          <CheckCircle2 size={14} />
                          Có thể mua
                        </>
                      )
                      : (
                        <>
                          <AlertTriangle size={14} />
                          Chưa thể mua
                        </>
                      )
                    }
                  </div>
                </article>
              );
            }
          )}
        </main>

        <aside className="zc-cart-summary">
          <div className="zc-cart-summary-heading">
            <ShoppingBag size={19} />

            <h2>
              Tóm tắt đơn hàng
            </h2>
          </div>

          <div className="zc-cart-summary-row">
            <span>
              Loại sản phẩm
            </span>

            <strong>
              {cart.summary.itemCount}
            </strong>
          </div>

          <div className="zc-cart-summary-row">
            <span>
              Tổng số lượng
            </span>

            <strong>
              {cart.summary.totalQuantity}
            </strong>
          </div>

          <div className="zc-cart-summary-row">
            <span>
              Tạm tính
            </span>

            <strong>
              {formatMoney(
                cart.summary.subtotal
              )}
              đ
            </strong>
          </div>

          <div className="zc-cart-summary-row">
            <span>
              Phí vận chuyển
            </span>

            <strong>
              Tính khi thanh toán
            </strong>
          </div>

          <div className="zc-cart-summary-total">
            <span>
              Tổng tạm tính
            </span>

            <strong>
              {formatMoney(
                cart.summary.subtotal
              )}
              đ
            </strong>
          </div>

          <button
            type="button"
            className="zc-cart-checkout"
            disabled={
              cart.items.length === 0 ||
              cart.summary
                .unavailableItemCount > 0 ||
              cart.items.some(
                item =>
                  !item.availability
                    .isPurchasable
              )
            }
            onClick={() =>
              navigate('/checkout')
            }
          >
            Thanh toán
          </button>

          <Link
            to="/catalog"
            className="zc-cart-continue"
          >
            Tiếp tục mua sắm
            <ArrowRight size={15} />
          </Link>
        </aside>
      </div>
    </section>
  );
}

export default CartPage;
