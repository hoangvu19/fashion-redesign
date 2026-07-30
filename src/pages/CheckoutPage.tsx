import {
  useEffect,
  useState
} from 'react';

import {
  AlertTriangle,
  CheckCircle2,
  LoaderCircle,
  MapPin,
  Package,
  ShieldCheck
} from 'lucide-react';

import {
  Link
} from 'react-router-dom';

import {
  ApiError
} from '../lib/apiClient';

import {
  getAddresses,
  setDefaultAddress,
  type Address
} from '../lib/addressApi';

import {
  createOrder,
  getCheckoutSummary,
  type CheckoutSummary,
  type CreatedOrder
} from '../lib/checkoutApi';
import {
  getVouchers,
  type Voucher
} from '../lib/voucherApi';

import '../styles/commerce.css';

function formatMoney(
  value: number
): string {
  return new Intl.NumberFormat(
    'vi-VN'
  ).format(value);
}

function getErrorMessage(
  error: unknown
): string {
  return error instanceof ApiError
    ? error.message
    : 'Đã xảy ra lỗi. Vui lòng thử lại.';
}

export function CheckoutPage() {
  const [
    addresses,
    setAddresses
  ] = useState<Address[]>([]);

  const [
    checkout,
    setCheckout
  ] = useState<CheckoutSummary | null>(
    null
  );

  const [
    selectedAddressId,
    setSelectedAddressId
  ] = useState('');

  const [
    voucherCode,
    setVoucherCode
  ] = useState('');
  const [vouchers, setVouchers] = useState<Voucher[]>([]);

  const [
    createdOrder,
    setCreatedOrder
  ] = useState<CreatedOrder | null>(
    null
  );

  const [
    isLoading,
    setIsLoading
  ] = useState(true);

  const [
    isSubmitting,
    setIsSubmitting
  ] = useState(false);

  const [
    error,
    setError
  ] = useState('');

  async function loadCheckout():
  Promise<void> {
    setIsLoading(true);
    setError('');

    try {
      const [
        addressItems,
        summary,
        voucherItems
      ] =
        await Promise.all([
          getAddresses(),
          getCheckoutSummary(),
          getVouchers()
        ]);

      setAddresses(
        addressItems
      );
      setVouchers(voucherItems);

      setCheckout(
        summary
      );

      setSelectedAddressId(
        summary.address?.id ||
        addressItems.find(
          address =>
            address.isDefault
        )?.id ||
        addressItems[0]?.id ||
        ''
      );
    }
    catch (requestError) {
      setError(
        getErrorMessage(
          requestError
        )
      );
    }
    finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadCheckout();
  }, []);

  async function handlePlaceOrder():
  Promise<void> {
    if (
      isSubmitting ||
      !selectedAddressId
    ) {
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      if (
        checkout?.address?.id !==
        selectedAddressId
      ) {
        await setDefaultAddress(
          selectedAddressId
        );
      }

      const refreshedSummary =
        await getCheckoutSummary();

      setCheckout(
        refreshedSummary
      );

      if (
        !refreshedSummary.canCheckout ||
        refreshedSummary.address?.id !==
          selectedAddressId
      ) {
        throw new ApiError({
          status:
            409,
          code:
            'CHECKOUT_NOT_READY',
          message:
            refreshedSummary.issues[0]
              ?.message ||
            'Đơn hàng chưa đủ điều kiện thanh toán.'
        });
      }

      const order =
        await createOrder({
          addressId:
            selectedAddressId,
          voucherCode
        });

      setCreatedOrder(order);

      window.dispatchEvent(
        new CustomEvent(
          'cart:updated',
          {
            detail: {
              totalQuantity:
                0
            }
          }
        )
      );
    }
    catch (requestError) {
      setError(
        getErrorMessage(
          requestError
        )
      );
    }
    finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <section className="content-section checkout-page-state">
        <LoaderCircle
          className="checkout-spinner"
          size={28}
        />
        Đang kiểm tra đơn hàng...
      </section>
    );
  }

  if (createdOrder) {
    return (
      <section className="content-section checkout-success">
        <CheckCircle2 size={46} />

        <h1>
          Đặt hàng thành công
        </h1>

        <p>
          Mã đơn hàng:
          {' '}
          <strong>
            {createdOrder.id}
          </strong>
        </p>

        <p>
          Tổng thanh toán:
          {' '}
          <strong>
            {formatMoney(
              createdOrder.amounts.total
            )}
            đ
          </strong>
        </p>

        <div className="checkout-actions">
          <Link
            to="/profile"
            className="primary-button"
          >
            Xem tài khoản
          </Link>

          <Link
            to="/catalog"
            className="secondary-button"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      </section>
    );
  }

  if (
    !checkout &&
    error
  ) {
    return (
      <section className="content-section checkout-page-state">
        <AlertTriangle size={32} />
        <p>{error}</p>

        <button
          type="button"
          className="primary-button"
          onClick={() =>
            void loadCheckout()
          }
        >
          Thử lại
        </button>
      </section>
    );
  }

  if (!checkout) {
    return null;
  }

  return (
    <section className="content-section commerce-page checkout-page">
      <header className="commerce-promo-banner">
        <span className="pill">
          <ShieldCheck size={15} />
          Thanh toán an toàn
        </span>

        <h1>
          Xác nhận đơn hàng
        </h1>

        <p>
          Giá, tồn kho và tổng tiền được xác nhận lại tại máy chủ trước khi tạo đơn.
        </p>
      </header>

      {error && (
        <div
          className="checkout-alert"
          role="alert"
        >
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      <div className="checkout-layout">
        <main className="checkout-main">
          <section className="checkout-card">
            <div className="checkout-section-heading">
              <MapPin size={19} />
              <h2>
                Địa chỉ giao hàng
              </h2>
            </div>

            {addresses.length === 0 ? (
              <div className="checkout-empty">
                <p>
                  Bạn chưa có địa chỉ giao hàng.
                </p>

                <Link
                  to="/profile#address-section"
                  className="primary-button"
                >
                  Thêm địa chỉ
                </Link>
              </div>
            ) : (
              <div className="checkout-address-list">
                {addresses.map(
                  address => (
                    <label
                      key={address.id}
                      className={
                        selectedAddressId ===
                        address.id
                          ? 'checkout-address active'
                          : 'checkout-address'
                      }
                    >
                      <input
                        type="radio"
                        name="checkout-address"
                        value={address.id}
                        checked={
                          selectedAddressId ===
                          address.id
                        }
                        onChange={() =>
                          setSelectedAddressId(
                            address.id
                          )
                        }
                      />

                      <span>
                        <strong>
                          {address.recipientName}
                        </strong>

                        <small>
                          {address.phoneNumber}
                        </small>

                        <small>
                          {address.addressDetail},
                          {' '}
                          {address.city}
                        </small>
                      </span>

                      {address.isDefault && (
                        <em>
                          Mặc định
                        </em>
                      )}
                    </label>
                  )
                )}
              </div>
            )}
          </section>

          <section className="checkout-card">
            <div className="checkout-section-heading">
              <Package size={19} />
              <h2>
                Sản phẩm
              </h2>
            </div>

            <div className="checkout-item-list">
              {checkout.items.map(
                item => (
                  <article
                    key={item.id}
                    className="checkout-item"
                  >
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                      />
                    )}

                    <div>
                      <strong>
                        {item.productName}
                      </strong>

                      <small>
                        {item.variantLabel}
                        {' · '}
                        Số lượng {item.quantity}
                      </small>

                      {!item.isPurchasable && (
                        <small className="checkout-item-error">
                          {item.issues[0]
                            ?.message ||
                            'Sản phẩm chưa thể mua.'}
                        </small>
                      )}
                    </div>

                    <strong>
                      {formatMoney(
                        item.lineTotal
                      )}
                      đ
                    </strong>
                  </article>
                )
              )}
            </div>
          </section>
        </main>

        <aside className="checkout-card checkout-summary-card">
          <h2>
            Tổng thanh toán
          </h2>

          <label className="checkout-voucher">
            <span>
              Mã giảm giá
            </span>

            <select
              value={voucherCode}
              onChange={(event) =>
                setVoucherCode(
                  event.target.value
                )
              }
            >
              <option value="">Không sử dụng voucher</option>
              {vouchers.map((voucher) => (
                <option key={voucher.id} value={voucher.code}>
                  {voucher.code} — {voucher.title}
                </option>
              ))}
            </select>
          </label>

          <div className="summary-row">
            <span>
              Tạm tính
            </span>

            <strong>
              {formatMoney(
                checkout.summary.subtotal
              )}
              đ
            </strong>
          </div>

          <div className="summary-row">
            <span>
              Phí vận chuyển
            </span>

            <strong>
              {formatMoney(
                checkout.summary.shippingFee
              )}
              đ
            </strong>
          </div>

          <div className="summary-row checkout-total">
            <span>
              Tổng cộng
            </span>

            <strong>
              {formatMoney(
                checkout.summary.total
              )}
              đ
            </strong>
          </div>

          {checkout.issues.length > 0 && (
            <ul className="checkout-issues">
              {checkout.issues.map(
                issue => (
                  <li key={issue.code}>
                    {issue.message}
                  </li>
                )
              )}
            </ul>
          )}

          <button
            type="button"
            className="primary-button"
            disabled={
              isSubmitting ||
              !selectedAddressId ||
              checkout.items.length === 0 ||
              checkout.summary
                .unavailableItemCount > 0
            }
            onClick={() =>
              void handlePlaceOrder()
            }
          >
            {isSubmitting
              ? 'Đang tạo đơn...'
              : 'Đặt hàng COD'}
          </button>

          <Link
            to="/cart"
            className="secondary-button"
          >
            Quay lại giỏ hàng
          </Link>
        </aside>
      </div>
    </section>
  );
}

export default CheckoutPage;
