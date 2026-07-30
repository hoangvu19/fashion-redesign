const findCurrentCartHeaderQuery = `
SELECT TOP (1)
  CONVERT(
    VARCHAR(30),
    user_row.id_user
  ) AS userId,

  CASE
    WHEN cart_row.id_cart IS NULL
      THEN NULL
    ELSE CONVERT(
      VARCHAR(30),
      cart_row.id_cart
    )
  END AS cartId,

  cart_row.created_at AS createdAt,
  cart_row.updated_at AS updatedAt

FROM dbo.users AS user_row

LEFT JOIN dbo.carts AS cart_row
  ON cart_row.id_user =
     user_row.id_user

WHERE
  user_row.id_user =
    @userId

  AND ISNULL(
    user_row.is_deleted,
    0
  ) = 0;
`;

const findCurrentCartItemsQuery = `
SELECT
  CONVERT(
    VARCHAR(30),
    cart_item.id_cart_item
  ) AS id,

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

  ISNULL(
    stock_data.availableStock,
    0
  ) AS availableStock,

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
      product_row.status_product = 'ACTIVE'

      AND ISNULL(
        product_row.is_deleted,
        0
      ) = 0

      AND ISNULL(
        variant_row.is_deleted,
        0
      ) = 0

      AND vendor_row.status_vendor = 'APPROVED'

      AND ISNULL(
        vendor_row.is_deleted,
        0
      ) = 0

      AND ISNULL(
        stock_data.availableStock,
        0
      ) >= cart_item.quantity

      THEN CAST(1 AS BIT)

    ELSE CAST(0 AS BIT)
  END AS isPurchasable,

  cart_item.updated_at AS updatedAt

FROM dbo.carts AS cart_row

INNER JOIN dbo.cart_items AS cart_item
  ON cart_item.id_cart =
     cart_row.id_cart

INNER JOIN dbo.product_variants
  AS variant_row
  ON variant_row.id_variant =
     cart_item.id_variant

INNER JOIN dbo.products AS product_row
  ON product_row.id_product =
     variant_row.id_product

INNER JOIN dbo.vendors AS vendor_row
  ON vendor_row.id_vendor =
     product_row.id_vendor

OUTER APPLY
(
  SELECT TOP (1)
    image_row.url_image AS imageUrl

  FROM dbo.product_images AS image_row

  WHERE image_row.id_product =
        product_row.id_product

  ORDER BY
    ISNULL(
      image_row.sort_order,
      999999
    ),

    image_row.id_product_image
) AS product_image

OUTER APPLY
(
  SELECT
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

  FROM dbo.inventory AS inventory_row

  WHERE inventory_row.id_variant =
        variant_row.id_variant
) AS stock_data

WHERE cart_row.id_user =
      @userId

ORDER BY
  cart_item.id_cart_item;
`;

const findUserForCartWriteQuery = `
SELECT TOP (1)
  CONVERT(
    VARCHAR(30),
    user_row.id_user
  ) AS userId

FROM dbo.users AS user_row
WITH
(
  UPDLOCK,
  HOLDLOCK
)

WHERE
  user_row.id_user =
    @userId

  AND ISNULL(
    user_row.is_deleted,
    0
  ) = 0;
`;

const findVariantForCartWriteQuery = `
SELECT TOP (1)
  variant_row.id_variant AS variantId,

  product_row.status_product
    AS productStatus,

  ISNULL(
    product_row.is_deleted,
    0
  ) AS isProductDeleted,

  ISNULL(
    variant_row.is_deleted,
    0
  ) AS isVariantDeleted,

  vendor_row.status_vendor
    AS vendorStatus,

  ISNULL(
    vendor_row.is_deleted,
    0
  ) AS isVendorDeleted,

  ISNULL(
    stock_data.availableStock,
    0
  ) AS availableStock

FROM dbo.product_variants AS variant_row

INNER JOIN dbo.products AS product_row
  ON product_row.id_product =
     variant_row.id_product

INNER JOIN dbo.vendors AS vendor_row
  ON vendor_row.id_vendor =
     product_row.id_vendor

OUTER APPLY
(
  SELECT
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

  FROM dbo.inventory AS inventory_row

  WHERE inventory_row.id_variant =
        variant_row.id_variant
) AS stock_data

WHERE variant_row.id_variant =
      @variantId;
`;

const findCartByUserIdForUpdateQuery = `
SELECT TOP (1)
  CONVERT(
    VARCHAR(30),
    cart_row.id_cart
  ) AS cartId

FROM dbo.carts AS cart_row
WITH
(
  UPDLOCK,
  HOLDLOCK
)

WHERE cart_row.id_user =
      @userId;
`;

const createCartQuery = `
INSERT INTO dbo.carts
(
  id_user,
  created_at,
  updated_at
)
OUTPUT
  CONVERT(
    VARCHAR(30),
    INSERTED.id_cart
  ) AS cartId
VALUES
(
  @userId,
  SYSUTCDATETIME(),
  SYSUTCDATETIME()
);
`;

const findCartItemForUpdateQuery = `
SELECT TOP (1)
  CONVERT(
    VARCHAR(30),
    cart_item.id_cart_item
  ) AS cartItemId,

  cart_item.quantity

FROM dbo.cart_items AS cart_item
WITH
(
  UPDLOCK,
  HOLDLOCK
)

WHERE
  cart_item.id_cart =
    @cartId

  AND cart_item.id_variant =
    @variantId;
`;

const createCartItemQuery = `
INSERT INTO dbo.cart_items
(
  id_cart,
  id_variant,
  quantity,
  updated_at
)
OUTPUT
  CONVERT(
    VARCHAR(30),
    INSERTED.id_cart_item
  ) AS cartItemId,

  INSERTED.quantity
VALUES
(
  @cartId,
  @variantId,
  @quantity,
  SYSUTCDATETIME()
);
`;

const updateCartItemQuantityQuery = `
UPDATE dbo.cart_items
SET
  quantity =
    @quantity,

  updated_at =
    SYSUTCDATETIME()

OUTPUT
  CONVERT(
    VARCHAR(30),
    INSERTED.id_cart_item
  ) AS cartItemId,

  INSERTED.quantity

WHERE id_cart_item =
      @cartItemId;
`;

const touchCartQuery = `
UPDATE dbo.carts
SET updated_at =
    SYSUTCDATETIME()
WHERE id_cart =
      @cartId;
`;

module.exports = {
  findCurrentCartHeaderQuery,
  findCurrentCartItemsQuery,
  findUserForCartWriteQuery,
  findVariantForCartWriteQuery,
  findCartByUserIdForUpdateQuery,
  createCartQuery,
  findCartItemForUpdateQuery,
  createCartItemQuery,
  updateCartItemQuantityQuery,
  touchCartQuery
};