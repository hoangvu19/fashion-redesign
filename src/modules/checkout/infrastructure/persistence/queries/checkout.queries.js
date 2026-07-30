const findCheckoutCartItemsByUserIdQuery = `
SELECT
  CONVERT(
    VARCHAR(30),
    cart_item.id_cart_item
  ) AS cartItemId,

  CONVERT(
    VARCHAR(30),
    cart_row.id_cart
  ) AS cartId,

  CONVERT(
    VARCHAR(30),
    product_row.id_product
  ) AS productId,

  product_row.base_name_product
    AS productName,

  COALESCE(
    NULLIF(
      product_row.image_url_product,
      ''
    ),
    product_image.imageUrl
  ) AS imageUrl,

  product_row.status_product
    AS productStatus,

  ISNULL(
    product_row.is_deleted,
    0
  ) AS isProductDeleted,

  variant_row.id_variant
    AS variantId,

  variant_row.variant_label
    AS variantLabel,

  variant_row.sku,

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
    vendor_row.id_vendor
  ) AS vendorId,

  vendor_row.name_vendor
    AS vendorName,

  vendor_row.status_vendor
    AS vendorStatus,

  ISNULL(
    vendor_row.is_deleted,
    0
  ) AS isVendorDeleted,

  cart_item.quantity,

  CONVERT(
    BIGINT,
    cart_item.quantity
  ) *
  CONVERT(
    BIGINT,
    variant_row.price_variant
  ) AS lineTotal,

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

FROM dbo.carts AS cart_row

INNER JOIN dbo.cart_items
  AS cart_item
  ON cart_item.id_cart =
     cart_row.id_cart

INNER JOIN dbo.product_variants
  AS variant_row
  ON variant_row.id_variant =
     cart_item.id_variant

INNER JOIN dbo.products
  AS product_row
  ON product_row.id_product =
     variant_row.id_product

INNER JOIN dbo.vendors
  AS vendor_row
  ON vendor_row.id_vendor =
     product_row.id_vendor

OUTER APPLY
(
  SELECT TOP (1)
    image_row.url_image
      AS imageUrl

  FROM dbo.product_images
    AS image_row

  WHERE image_row.id_product =
        product_row.id_product

  ORDER BY
    ISNULL(
      image_row.sort_order,
      999999
    ),

    image_row.id_product_image
) AS product_image

WHERE cart_row.id_user =
      @userId

ORDER BY
  cart_item.id_cart_item;
`;

const findCheckoutDefaultAddressByUserIdQuery = `
SELECT TOP (1)
  CONVERT(
    VARCHAR(30),
    address_row.id_address
  ) AS id,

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

  address_row.city,

  CAST(
    ISNULL(
      address_row.is_default,
      0
    ) AS BIT
  ) AS isDefault

FROM dbo.user_addresses
  AS address_row

WHERE
  address_row.id_user =
    @userId

  AND ISNULL(
    address_row.is_deleted,
    0
  ) = 0

  AND ISNULL(
    address_row.is_default,
    0
  ) = 1

ORDER BY
  address_row.id_address DESC;
`;

function buildFindCheckoutInventoryByVariantIdsQuery(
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

  if (uniqueParameterNames.length === 0) {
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
  variant_row.id_variant
    AS variantId,

  ISNULL(
    SUM(
      CONVERT(
        BIGINT,
        ISNULL(
          inventory_row.available_stock,
          0
        )
      )
    ),
    0
  ) AS availableStock

FROM dbo.product_variants
  AS variant_row

LEFT JOIN dbo.inventory
  AS inventory_row
  ON inventory_row.id_variant =
     variant_row.id_variant

WHERE variant_row.id_variant
      IN (
        ${placeholders}
      )

GROUP BY
  variant_row.id_variant

ORDER BY
  variant_row.id_variant;
`;
}

module.exports = {
  findCheckoutCartItemsByUserIdQuery,
  findCheckoutDefaultAddressByUserIdQuery,
  buildFindCheckoutInventoryByVariantIdsQuery
};