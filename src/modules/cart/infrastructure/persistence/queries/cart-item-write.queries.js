const findOwnedCartItemForUpdateQuery = `
SELECT TOP (1)
  CONVERT(
    VARCHAR(30),
    cart_row.id_cart
  ) AS cartId,

  CONVERT(
    VARCHAR(30),
    cart_item.id_cart_item
  ) AS cartItemId,

  cart_item.quantity
    AS currentQuantity,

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

FROM dbo.carts AS cart_row
WITH
(
  UPDLOCK,
  HOLDLOCK
)

INNER JOIN dbo.cart_items AS cart_item
WITH
(
  UPDLOCK,
  HOLDLOCK
)
  ON cart_item.id_cart =
     cart_row.id_cart

INNER JOIN dbo.product_variants AS variant_row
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

WHERE
  cart_row.id_user =
    @userId

  AND cart_item.id_cart_item =
    @cartItemId;
`;

const updateOwnedCartItemQuantityQuery = `
UPDATE dbo.cart_items
SET
  quantity =
    @quantity,

  updated_at =
    SYSUTCDATETIME()

WHERE
  id_cart =
    @cartId

  AND id_cart_item =
    @cartItemId;
`;

const findOwnedCartItemForDeleteQuery = `
SELECT TOP (1)
  CONVERT(
    VARCHAR(30),
    cart_row.id_cart
  ) AS cartId,

  CONVERT(
    VARCHAR(30),
    cart_item.id_cart_item
  ) AS cartItemId

FROM dbo.carts AS cart_row
WITH
(
  UPDLOCK,
  HOLDLOCK
)

INNER JOIN dbo.cart_items AS cart_item
WITH
(
  UPDLOCK,
  HOLDLOCK
)
  ON cart_item.id_cart =
     cart_row.id_cart

WHERE
  cart_row.id_user =
    @userId

  AND cart_item.id_cart_item =
    @cartItemId;
`;

const deleteCartItemQuery = `
DELETE FROM dbo.cart_items
WHERE
  id_cart =
    @cartId

  AND id_cart_item =
    @cartItemId;
`;

const touchCartAfterWriteQuery = `
UPDATE dbo.carts
SET
  updated_at =
    SYSUTCDATETIME()

WHERE id_cart =
      @cartId;
`;

module.exports = {
  findOwnedCartItemForUpdateQuery,
  updateOwnedCartItemQuantityQuery,
  findOwnedCartItemForDeleteQuery,
  deleteCartItemQuery,
  touchCartAfterWriteQuery
};