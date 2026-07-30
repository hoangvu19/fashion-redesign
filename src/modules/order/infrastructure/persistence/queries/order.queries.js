const findOwnedOrderAddressQuery = `
SELECT TOP (1)
  CONVERT(
    VARCHAR(30),
    address_row.id_address
  ) AS addressId,

  CONVERT(
    VARCHAR(30),
    address_row.id_user
  ) AS userId,

  address_row.recipient_name
    AS recipientName,

  address_row.phone_recipient
    AS phoneNumber,

  address_row.address_detail
    AS addressDetail,

  address_row.city

FROM dbo.user_addresses
  AS address_row
  WITH (
    UPDLOCK,
    HOLDLOCK
  )

WHERE
  address_row.id_address =
    @addressId

  AND address_row.id_user =
    @userId

  AND ISNULL(
    address_row.is_deleted,
    0
  ) = 0;
`;

const findOrderCartItemsQuery = `
SELECT
  CONVERT(
    VARCHAR(30),
    cart_row.id_cart
  ) AS cartId,

  CONVERT(
    VARCHAR(30),
    cart_item.id_cart_item
  ) AS cartItemId,

  cart_item.id_variant
    AS variantId,

  cart_item.quantity,

  variant_row.price_variant
    AS price,

  variant_row.original_price_variant
    AS originalPrice,

  ISNULL(
    variant_row.is_deleted,
    0
  ) AS isVariantDeleted,

  CONVERT(
    VARCHAR(30),
    product_row.id_product
  ) AS productId,

  CONVERT(
    VARCHAR(30),
    product_row.id_vendor
  ) AS vendorId,

  CONVERT(
    VARCHAR(30),
    product_row.id_category
  ) AS categoryId,

  product_row.base_name_product
    AS productName,

  product_row.status_product
    AS productStatus,

  ISNULL(
    product_row.is_deleted,
    0
  ) AS isProductDeleted,

  vendor_row.status_vendor
    AS vendorStatus,

  ISNULL(
    vendor_row.is_deleted,
    0
  ) AS isVendorDeleted,

  CASE
    WHEN
      product_row.status_product =
        'ACTIVE'

      AND ISNULL(
        product_row.is_deleted,
        0
      ) = 0

      AND ISNULL(
        variant_row.is_deleted,
        0
      ) = 0

      AND vendor_row.status_vendor =
        'APPROVED'

      AND ISNULL(
        vendor_row.is_deleted,
        0
      ) = 0

      THEN CAST(1 AS BIT)

    ELSE CAST(0 AS BIT)
  END AS isCatalogPurchasable

FROM dbo.carts
  AS cart_row
  WITH (
    UPDLOCK,
    HOLDLOCK
  )

INNER JOIN dbo.cart_items
  AS cart_item
  WITH (
    UPDLOCK,
    HOLDLOCK
  )
  ON cart_item.id_cart =
     cart_row.id_cart

INNER JOIN dbo.product_variants
  AS variant_row
  WITH (
    UPDLOCK,
    HOLDLOCK
  )
  ON variant_row.id_variant =
     cart_item.id_variant

INNER JOIN dbo.products
  AS product_row
  WITH (
    HOLDLOCK
  )
  ON product_row.id_product =
     variant_row.id_product

INNER JOIN dbo.vendors
  AS vendor_row
  WITH (
    HOLDLOCK
  )
  ON vendor_row.id_vendor =
     product_row.id_vendor

WHERE cart_row.id_user =
      @userId

ORDER BY
  cart_item.id_cart_item;
`;

function buildFindLockedInventoryByVariantIdsQuery(
  parameterNames = []
) {
  if (!Array.isArray(parameterNames)) {
    throw new TypeError(
      'parameterNames phải là một mảng.'
    );
  }

  const uniqueParameterNames = [
    ...new Set(parameterNames)
  ];

  if (
    uniqueParameterNames.length === 0
  ) {
    throw new TypeError(
      'Cần ít nhất một variant parameter.'
    );
  }

  for (
    const parameterName
    of uniqueParameterNames
  ) {
    if (
      typeof parameterName !==
        'string' ||
      !/^variantId\d+$/.test(
        parameterName
      )
    ) {
      throw new TypeError(
        `Tên parameter không hợp lệ: ${String(parameterName)}`
      );
    }
  }

  const placeholders =
    uniqueParameterNames
      .map(
        parameterName =>
          `@${parameterName}`
      )
      .join(', ');

  return `
SELECT
  CONVERT(
    VARCHAR(30),
    inventory_row.id_inventory
  ) AS inventoryId,

  inventory_row.id_warehouse
    AS warehouseId,

  inventory_row.id_variant
    AS variantId,

  inventory_row.physical_stock
    AS physicalStock,

  inventory_row.available_stock
    AS availableStock,

  ISNULL(
    inventory_row.safety_stock,
    0
  ) AS safetyStock

FROM dbo.inventory
  AS inventory_row
  WITH (
    UPDLOCK,
    HOLDLOCK,
    ROWLOCK
  )

WHERE inventory_row.id_variant
      IN (
        ${placeholders}
      )

ORDER BY
  inventory_row.id_variant,
  inventory_row.id_inventory;
`;
}

const findVoucherByCodeForOrderQuery = `
SELECT TOP (1)
  voucher_row.id_voucher
    AS voucherId,

  voucher_row.code_voucher
    AS voucherCode,

  voucher_row.discount_type
    AS discountType,

  voucher_row.discount_value
    AS discountValue,

  ISNULL(
    voucher_row.min_order_value,
    0
  ) AS minOrderValue,

  voucher_row.max_discount_amount
    AS maxDiscountAmount,

  voucher_row.started_at
    AS startedAt,

  voucher_row.expired_at
    AS expiredAt,

  voucher_row.total_quantity
    AS totalQuantity,

  ISNULL(
    voucher_row.used_quantity,
    0
  ) AS usedQuantity,

  CAST(
    ISNULL(
      voucher_row.is_active,
      0
    ) AS BIT
  ) AS isActive,

  user_voucher.id_user_voucher
    AS userVoucherId,

  CAST(
    ISNULL(
      user_voucher.is_used,
      0
    ) AS BIT
  ) AS isUserVoucherUsed,

  CASE
    WHEN
      GETDATE() >=
        voucher_row.started_at

      AND GETDATE() <=
        voucher_row.expired_at

      THEN CAST(1 AS BIT)

    ELSE CAST(0 AS BIT)
  END AS isWithinTimeRange,

  CASE
    WHEN
      ISNULL(
        voucher_row.used_quantity,
        0
      ) <
      voucher_row.total_quantity

      THEN CAST(1 AS BIT)

    ELSE CAST(0 AS BIT)
  END AS hasAvailableQuantity

FROM dbo.vouchers
  AS voucher_row
  WITH (
    UPDLOCK,
    HOLDLOCK
  )

OUTER APPLY
(
  SELECT TOP (1)
    assignment_row.id_user_voucher,

    assignment_row.is_used

  FROM dbo.user_vouchers
    AS assignment_row
    WITH (
      UPDLOCK,
      HOLDLOCK
    )

  WHERE
    assignment_row.id_user =
      @userId

    AND assignment_row.id_voucher =
      voucher_row.id_voucher

  ORDER BY
    ISNULL(
      assignment_row.is_used,
      0
    ),

    assignment_row.id_user_voucher
) AS user_voucher

WHERE UPPER(
        voucher_row.code_voucher
      ) = @voucherCode;
`;

const findVoucherRestrictionsQuery = `
SELECT
  'PRODUCT'
    AS restrictionType,

  CONVERT(
    VARCHAR(100),
    product_rule.id_product
  ) AS restrictionValue

FROM dbo.voucher_products
  AS product_rule
  WITH (
    HOLDLOCK
  )

WHERE product_rule.id_voucher =
      @voucherId

UNION ALL

SELECT
  'CATEGORY'
    AS restrictionType,

  CONVERT(
    VARCHAR(100),
    category_rule.id_category
  ) AS restrictionValue

FROM dbo.voucher_categories
  AS category_rule
  WITH (
    HOLDLOCK
  )

WHERE category_rule.id_voucher =
      @voucherId

UNION ALL

SELECT
  'VENDOR'
    AS restrictionType,

  CONVERT(
    VARCHAR(100),
    vendor_rule.id_vendor
  ) AS restrictionValue

FROM dbo.voucher_vendors
  AS vendor_rule
  WITH (
    HOLDLOCK
  )

WHERE vendor_rule.id_voucher =
      @voucherId;
`;

const insertOrderQuery = `
INSERT INTO dbo.orders
(
  id_order,
  id_user,
  id_address,
  id_voucher,
  order_status,
  payment_status,
  shipping_fee,
  raw_amount,
  discount_amount,
  total_amount,
  created_at,
  updated_at
)
OUTPUT
  inserted.id_order
    AS orderId,

  CONVERT(
    VARCHAR(30),
    inserted.id_user
  ) AS userId,

  CONVERT(
    VARCHAR(30),
    inserted.id_address
  ) AS addressId,

  inserted.id_voucher
    AS voucherId,

  inserted.order_status
    AS orderStatus,

  inserted.payment_status
    AS paymentStatus,

  inserted.shipping_fee
    AS shippingFee,

  inserted.raw_amount
    AS rawAmount,

  inserted.discount_amount
    AS discountAmount,

  inserted.total_amount
    AS totalAmount,

  inserted.created_at
    AS createdAt

VALUES
(
  @orderId,
  @userId,
  @addressId,
  @voucherId,
  'PENDING',
  'UNPAID',
  @shippingFee,
  @rawAmount,
  @discountAmount,
  @totalAmount,
  GETDATE(),
  GETDATE()
);
`;

const insertOrderItemQuery = `
INSERT INTO dbo.order_items
(
  id_order,
  id_variant,
  quantity,
  price_at_purchase,
  is_reviewed
)
OUTPUT
  CONVERT(
    VARCHAR(30),
    inserted.id_order_item
  ) AS orderItemId,

  inserted.id_order
    AS orderId,

  inserted.id_variant
    AS variantId,

  inserted.quantity,

  inserted.price_at_purchase
    AS priceAtPurchase

VALUES
(
  @orderId,
  @variantId,
  @quantity,
  @priceAtPurchase,
  0
);
`;

const decrementInventoryRowQuery = `
UPDATE dbo.inventory
WITH (
  ROWLOCK
)
SET
  physical_stock =
    physical_stock -
    @quantity,

  available_stock =
    available_stock -
    @quantity

OUTPUT
  CONVERT(
    VARCHAR(30),
    inserted.id_inventory
  ) AS inventoryId,

  inserted.id_warehouse
    AS warehouseId,

  inserted.id_variant
    AS variantId,

  inserted.physical_stock
    AS physicalStock,

  inserted.available_stock
    AS availableStock

WHERE
  id_inventory =
    @inventoryId

  AND physical_stock >=
      @quantity

  AND available_stock >=
      @quantity;
`;

const insertInventoryTransactionQuery = `
INSERT INTO dbo.inventory_transactions
(
  id_warehouse,
  id_variant,
  quantity_changed,
  transaction_type,
  id_reference_document,
  created_at
)
VALUES
(
  @warehouseId,
  @variantId,
  -@quantity,
  'ORDER',
  @orderId,
  GETDATE()
);
`;

const incrementVariantSoldQuery = `
UPDATE dbo.product_variants
SET sold_variant =
      ISNULL(
        sold_variant,
        0
      ) +
      @quantity

WHERE id_variant =
      @variantId;
`;

const incrementVoucherUsageQuery = `
UPDATE dbo.vouchers
WITH (
  UPDLOCK,
  HOLDLOCK
)
SET used_quantity =
      ISNULL(
        used_quantity,
        0
      ) + 1

OUTPUT
  inserted.id_voucher
    AS voucherId,

  inserted.used_quantity
    AS usedQuantity

WHERE
  id_voucher =
    @voucherId

  AND ISNULL(
        is_active,
        0
      ) = 1

  AND GETDATE() >=
      started_at

  AND GETDATE() <=
      expired_at

  AND ISNULL(
        used_quantity,
        0
      ) <
      total_quantity;
`;

const markUserVoucherUsedQuery = `
UPDATE dbo.user_vouchers
WITH (
  UPDLOCK,
  HOLDLOCK
)
SET
  is_used = 1,
  used_at = GETDATE()

OUTPUT
  inserted.id_user_voucher
    AS userVoucherId

WHERE
  id_user_voucher =
    @userVoucherId

  AND id_user =
    @userId

  AND ISNULL(
        is_used,
        0
      ) = 0;
`;

const insertPaymentTransactionQuery = `
INSERT INTO dbo.payment_transactions
(
  id_order,
  gateway_name,
  reference_code,
  amount,
  status_payment,
  created_at
)
OUTPUT
  CONVERT(
    VARCHAR(30),
    inserted.id_payment
  ) AS paymentId,

  inserted.id_order
    AS orderId,

  inserted.gateway_name
    AS gatewayName,

  inserted.reference_code
    AS referenceCode,

  inserted.amount,

  inserted.status_payment
    AS paymentStatus,

  inserted.created_at
    AS createdAt

VALUES
(
  @orderId,
  'COD',
  @paymentReference,
  @amount,
  'PENDING',
  GETDATE()
);
`;

const insertInitialOrderStatusQuery = `
INSERT INTO dbo.order_status_history
(
  id_order,
  previous_status,
  next_status,
  changed_by_user,
  comment_history,
  created_at
)
VALUES
(
  @orderId,
  NULL,
  'PENDING',
  @userId,
  N'Đơn hàng được tạo bởi khách hàng.',
  GETDATE()
);
`;

const deleteInventoryReservationsForCartQuery = `
DELETE FROM dbo.inventory_reservations
WHERE id_cart =
      @cartId;
`;

const deleteCartItemsQuery = `
DELETE cart_item
OUTPUT
  CONVERT(
    VARCHAR(30),
    deleted.id_cart_item
  ) AS deletedCartItemId

FROM dbo.cart_items
  AS cart_item

WHERE cart_item.id_cart =
      @cartId;
`;

const touchCartQuery = `
UPDATE dbo.carts
SET updated_at =
      GETDATE()

WHERE id_cart =
      @cartId;
`;

module.exports = {
  findOwnedOrderAddressQuery,
  findOrderCartItemsQuery,
  buildFindLockedInventoryByVariantIdsQuery,
  findVoucherByCodeForOrderQuery,
  findVoucherRestrictionsQuery,
  insertOrderQuery,
  insertOrderItemQuery,
  decrementInventoryRowQuery,
  insertInventoryTransactionQuery,
  incrementVariantSoldQuery,
  incrementVoucherUsageQuery,
  markUserVoucherUsedQuery,
  insertPaymentTransactionQuery,
  insertInitialOrderStatusQuery,
  deleteInventoryReservationsForCartQuery,
  deleteCartItemsQuery,
  touchCartQuery
};