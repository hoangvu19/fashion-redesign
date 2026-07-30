const ConflictError = require(
  '../../../../../shared/domain/errors/ConflictError'
);

const NotFoundError = require(
  '../../../../../shared/domain/errors/NotFoundError'
);

const SQL_INT_MAX =
  2147483647n;

function toNonNegativeBigInt(
  value,
  fieldName
) {
  const normalizedValue =
    String(
      value ?? ''
    ).trim();

  if (
    !/^\d+$/.test(
      normalizedValue
    )
  ) {
    throw new Error(
      `${fieldName} từ database không hợp lệ.`
    );
  }

  return BigInt(
    normalizedValue
  );
}

function toSafeNumber(
  value,
  fieldName
) {
  if (
    value >
    BigInt(
      Number.MAX_SAFE_INTEGER
    )
  ) {
    throw new Error(
      `${fieldName} vượt quá giới hạn xử lý an toàn.`
    );
  }

  return Number(value);
}

class PreviewCheckoutHandler {
  constructor(
    cartRepository,
    addressRepository
  ) {
    if (!cartRepository) {
      throw new TypeError(
        'PreviewCheckoutHandler yêu cầu cartRepository.'
      );
    }

    if (!addressRepository) {
      throw new TypeError(
        'PreviewCheckoutHandler yêu cầu addressRepository.'
      );
    }

    this.cartRepository =
      cartRepository;

    this.addressRepository =
      addressRepository;
  }

  async handle(query) {
    const [
      cartResult,
      addresses
    ] =
      await Promise.all([
        this.cartRepository
          .findCurrentByUserId(
            query.userId
          ),

        this.addressRepository
          .findActiveByUserId(
            query.userId
          )
      ]);

    const sourceItems =
      Array.isArray(
        cartResult?.items
      )
        ? cartResult.items
        : [];

    if (sourceItems.length === 0) {
      throw new ConflictError(
        'Giỏ hàng đang trống.',
        'CHECKOUT_CART_EMPTY'
      );
    }

    const sourceAddresses =
      Array.isArray(addresses)
        ? addresses
        : [];

    const selectedAddress =
      sourceAddresses.find(
        address =>
          String(address.id) ===
          String(query.addressId)
      );

    if (!selectedAddress) {
      throw new NotFoundError(
        'Không tìm thấy địa chỉ giao hàng hợp lệ.',
        'CHECKOUT_ADDRESS_NOT_FOUND'
      );
    }

    let rawAmount =
      0n;

    const preparedItems =
      sourceItems.map(
        item => {
          const quantity =
            toNonNegativeBigInt(
              item.quantity,
              'Số lượng Cart item'
            );

          const price =
            toNonNegativeBigInt(
              item.price,
              'Giá sản phẩm'
            );

          const availableStock =
            toNonNegativeBigInt(
              item.availableStock,
              'Tồn kho'
            );

          const lineTotal =
            quantity *
            price;

          if (
            lineTotal >
            SQL_INT_MAX
          ) {
            throw new ConflictError(
              'Thành tiền của một sản phẩm vượt quá giới hạn đơn hàng.',
              'CHECKOUT_LINE_AMOUNT_LIMIT_EXCEEDED'
            );
          }

          rawAmount +=
            lineTotal;

          const hasEnoughStock =
            availableStock >=
            quantity;

          const isPurchasable =
            Boolean(
              item.isPurchasable
            ) &&
            hasEnoughStock;

          return {
            ...item,

            quantity:
              toSafeNumber(
                quantity,
                'Số lượng'
              ),

            price:
              toSafeNumber(
                price,
                'Giá sản phẩm'
              ),

            availableStock:
              toSafeNumber(
                availableStock,
                'Tồn kho'
              ),

            lineTotal:
              toSafeNumber(
                lineTotal,
                'Thành tiền'
              ),

            isPurchasable,

            hasEnoughStock
          };
        }
      );

    if (
      rawAmount >
      SQL_INT_MAX
    ) {
      throw new ConflictError(
        'Tổng tiền hàng vượt quá giới hạn đơn hàng.',
        'CHECKOUT_AMOUNT_LIMIT_EXCEEDED'
      );
    }

    const issues =
      preparedItems
        .filter(
          item =>
            !item.isPurchasable
        )
        .map(
          item => ({
            code:
              item.hasEnoughStock
                ? 'ITEM_NOT_PURCHASABLE'
                : 'INSUFFICIENT_STOCK',

            cartItemId:
              String(item.id),

            variantId:
              String(item.variantId),

            availableStock:
              item.availableStock,

            requestedQuantity:
              item.quantity
          })
        );

    return {
      cart:
        cartResult.cart,

      address:
        selectedAddress,

      items:
        preparedItems,

      pricing: {
        currency:
          'VND',

        rawAmount:
          Number(rawAmount),

        discountAmount:
          0,

        shippingFee:
          null,

        totalAmount:
          null,

        isFinal:
          false
      },

      readiness: {
        canPlaceOrder:
          issues.length === 0,

        issues
      }
    };
  }
}

module.exports =
  PreviewCheckoutHandler;