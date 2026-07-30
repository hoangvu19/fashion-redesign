const sql = require('mssql');

const listOrdersSql = `
SELECT
  order_row.id_order AS orderId,
  order_row.order_status AS orderStatus,
  order_row.payment_status AS paymentStatus,
  order_row.raw_amount AS rawAmount,
  order_row.shipping_fee AS shippingFee,
  order_row.discount_amount AS discountAmount,
  order_row.total_amount AS totalAmount,
  order_row.created_at AS createdAt,
  COUNT(*) OVER() AS totalCount,
  item_data.itemCount,
  item_data.totalQuantity,
  item_data.firstProductName,
  item_data.firstImageUrl
FROM dbo.orders AS order_row
OUTER APPLY (
  SELECT
    COUNT(*) AS itemCount,
    ISNULL(SUM(order_item.quantity), 0) AS totalQuantity,
    MIN(product_row.base_name_product) AS firstProductName,
    MIN(COALESCE(NULLIF(product_row.image_url_product, ''), image_row.imageUrl))
      AS firstImageUrl
  FROM dbo.order_items AS order_item
  INNER JOIN dbo.product_variants AS variant_row
    ON variant_row.id_variant = order_item.id_variant
  INNER JOIN dbo.products AS product_row
    ON product_row.id_product = variant_row.id_product
  OUTER APPLY (
    SELECT TOP (1) product_image.url_image AS imageUrl
    FROM dbo.product_images AS product_image
    WHERE product_image.id_product = product_row.id_product
    ORDER BY ISNULL(product_image.sort_order, 999999),
      product_image.id_product_image
  ) AS image_row
  WHERE order_item.id_order = order_row.id_order
) AS item_data
WHERE order_row.id_user = @userId
  AND (@status IS NULL OR order_row.order_status = @status)
ORDER BY order_row.created_at DESC, order_row.id_order DESC
OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY;
`;

const findOrderSql = `
SELECT TOP (1)
  order_row.id_order AS orderId,
  order_row.order_status AS orderStatus,
  order_row.payment_status AS paymentStatus,
  order_row.raw_amount AS rawAmount,
  order_row.shipping_fee AS shippingFee,
  order_row.discount_amount AS discountAmount,
  order_row.total_amount AS totalAmount,
  order_row.created_at AS createdAt,
  address_row.id_address AS addressId,
  address_row.recipient_name AS recipientName,
  address_row.phone_recipient AS phoneNumber,
  address_row.address_detail AS addressDetail,
  address_row.city
FROM dbo.orders AS order_row
LEFT JOIN dbo.user_addresses AS address_row
  ON address_row.id_address = order_row.id_address
WHERE order_row.id_order = @orderId
  AND order_row.id_user = @userId;
`;

const findItemsSql = `
SELECT
  order_item.id_order_item AS orderItemId,
  order_item.id_variant AS variantId,
  variant_row.id_product AS productId,
  product_row.base_name_product AS productName,
  variant_row.variant_label AS variantLabel,
  order_item.quantity,
  order_item.price_at_purchase AS priceAtPurchase,
  order_item.quantity * order_item.price_at_purchase AS lineTotal,
  order_item.is_reviewed AS isReviewed,
  COALESCE(NULLIF(product_row.image_url_product, ''), image_row.imageUrl)
    AS imageUrl
FROM dbo.order_items AS order_item
INNER JOIN dbo.product_variants AS variant_row
  ON variant_row.id_variant = order_item.id_variant
INNER JOIN dbo.products AS product_row
  ON product_row.id_product = variant_row.id_product
OUTER APPLY (
  SELECT TOP (1) product_image.url_image AS imageUrl
  FROM dbo.product_images AS product_image
  WHERE product_image.id_product = product_row.id_product
  ORDER BY ISNULL(product_image.sort_order, 999999),
    product_image.id_product_image
) AS image_row
WHERE order_item.id_order = @orderId
ORDER BY order_item.id_order_item;
`;

const findHistorySql = `
SELECT
  previous_status AS previousStatus,
  next_status AS nextStatus,
  comment_history AS comment,
  created_at AS createdAt
FROM dbo.order_status_history
WHERE id_order = @orderId
ORDER BY created_at;
`;

class SqlOrderReadRepository {
  constructor(queryExecutor) {
    this.queryExecutor = queryExecutor;
  }

  async listByUser({ userId, page, pageSize, status }) {
    const rows = await this.queryExecutor.many(listOrdersSql, {
      userId: { value: userId, type: sql.BigInt },
      status: { value: status, type: sql.VarChar(50) },
      offset: { value: (page - 1) * pageSize, type: sql.Int },
      pageSize: { value: pageSize, type: sql.Int }
    });

    return {
      items: rows,
      pagination: {
        page,
        pageSize,
        total: Number(rows[0]?.totalCount || 0)
      }
    };
  }

  async findDetailByUser({ userId, orderId }) {
    const parameters = {
      userId: { value: userId, type: sql.BigInt },
      orderId: { value: orderId, type: sql.VarChar(100) }
    };
    const order = await this.queryExecutor.first(findOrderSql, parameters);

    if (!order) {
      return null;
    }

    const [items, history] = await Promise.all([
      this.queryExecutor.many(findItemsSql, {
        orderId: parameters.orderId
      }),
      this.queryExecutor.many(findHistorySql, {
        orderId: parameters.orderId
      })
    ]);

    return { ...order, items, history };
  }
}

module.exports = SqlOrderReadRepository;
