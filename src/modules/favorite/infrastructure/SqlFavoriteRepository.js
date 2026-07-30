const sql = require('mssql');
const NotFoundError = require(
  '../../../shared/domain/errors/NotFoundError'
);

const listSql = `
SELECT
  product_row.id_product AS id,
  product_row.base_name_product AS name,
  product_row.segment_product AS segment,
  category_row.name_category AS category,
  product_row.description_product AS description,
  price_data.price,
  price_data.originalPrice,
  sold_data.sold,
  rating_data.rating,
  COALESCE(NULLIF(product_row.image_url_product, ''), image_data.imageUrl)
    AS image,
  COUNT(*) OVER() AS totalCount
FROM dbo.wishlists AS wishlist
INNER JOIN dbo.wishlist_items AS wishlist_item
  ON wishlist_item.id_wishlist = wishlist.id_wishlist
INNER JOIN dbo.products AS product_row
  ON product_row.id_product = wishlist_item.id_product
LEFT JOIN dbo.categories AS category_row
  ON category_row.id_category = product_row.id_category
OUTER APPLY (
  SELECT MIN(variant.price_variant) AS price,
    MAX(variant.original_price_variant) AS originalPrice
  FROM dbo.product_variants AS variant
  WHERE variant.id_product = product_row.id_product
    AND ISNULL(variant.is_deleted, 0) = 0
) AS price_data
OUTER APPLY (
  SELECT ISNULL(SUM(variant.sold_variant), 0) AS sold
  FROM dbo.product_variants AS variant
  WHERE variant.id_product = product_row.id_product
) AS sold_data
OUTER APPLY (
  SELECT AVG(CONVERT(DECIMAL(4, 2), review.rating_review)) AS rating
  FROM dbo.product_reviews AS review
  WHERE review.id_product = product_row.id_product
) AS rating_data
OUTER APPLY (
  SELECT TOP (1) image_row.url_image AS imageUrl
  FROM dbo.product_images AS image_row
  WHERE image_row.id_product = product_row.id_product
  ORDER BY ISNULL(image_row.sort_order, 999999),
    image_row.id_product_image
) AS image_data
WHERE wishlist.id_user = @userId
  AND ISNULL(product_row.is_deleted, 0) = 0
ORDER BY wishlist_item.id_wishlist_item DESC
OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY;
`;

const findProductSql = `
SELECT TOP (1) id_product AS productId
FROM dbo.products
WHERE id_product = @productId
  AND status_product = 'ACTIVE'
  AND ISNULL(is_deleted, 0) = 0;
`;

const findWishlistSql = `
SELECT TOP (1) id_wishlist AS wishlistId
FROM dbo.wishlists WITH (UPDLOCK, HOLDLOCK)
WHERE id_user = @userId;
`;

const createWishlistSql = `
INSERT INTO dbo.wishlists (id_user)
OUTPUT inserted.id_wishlist AS wishlistId
VALUES (@userId);
`;

const findItemSql = `
SELECT TOP (1) id_wishlist_item AS wishlistItemId
FROM dbo.wishlist_items
WHERE id_wishlist = @wishlistId
  AND id_product = @productId;
`;

const addItemSql = `
INSERT INTO dbo.wishlist_items (id_wishlist, id_product)
OUTPUT inserted.id_wishlist_item AS wishlistItemId
VALUES (@wishlistId, @productId);
`;

const removeItemSql = `
DELETE wishlist_item
OUTPUT deleted.id_wishlist_item AS wishlistItemId
FROM dbo.wishlist_items AS wishlist_item
INNER JOIN dbo.wishlists AS wishlist
  ON wishlist.id_wishlist = wishlist_item.id_wishlist
WHERE wishlist.id_user = @userId
  AND wishlist_item.id_product = @productId;
`;

class SqlFavoriteRepository {
  constructor(queryExecutor, transactionManager) {
    this.queryExecutor = queryExecutor;
    this.transactionManager = transactionManager;
  }

  userParameter(userId) {
    return { value: userId, type: sql.BigInt };
  }

  productParameter(productId) {
    return { value: productId, type: sql.BigInt };
  }

  async list({ userId, page, pageSize }) {
    const rows = await this.queryExecutor.many(listSql, {
      userId: this.userParameter(userId),
      offset: { value: (page - 1) * pageSize, type: sql.Int },
      pageSize: { value: pageSize, type: sql.Int }
    });
    return {
      items: rows.map(({ totalCount, ...item }) => item),
      pagination: {
        page,
        pageSize,
        total: Number(rows[0]?.totalCount || 0)
      }
    };
  }

  async add({ userId, productId }) {
    const product = await this.queryExecutor.first(findProductSql, {
      productId: this.productParameter(productId)
    });
    if (!product) {
      throw new NotFoundError('Không tìm thấy sản phẩm.', 'PRODUCT_NOT_FOUND');
    }

    return this.transactionManager.run(async transaction => {
      const context = { transaction };
      const userIdParameter = this.userParameter(userId);
      let wishlist = await this.queryExecutor.first(
        findWishlistSql,
        { userId: userIdParameter },
        context
      );
      if (!wishlist) {
        wishlist = await this.queryExecutor.first(
          createWishlistSql,
          { userId: userIdParameter },
          context
        );
      }
      const wishlistId = {
        value: wishlist.wishlistId,
        type: sql.BigInt
      };
      const existing = await this.queryExecutor.first(
        findItemSql,
        {
          wishlistId,
          productId: this.productParameter(productId)
        },
        context
      );
      if (existing) {
        return { productId: String(productId), created: false };
      }
      await this.queryExecutor.first(
        addItemSql,
        {
          wishlistId,
          productId: this.productParameter(productId)
        },
        context
      );
      return { productId: String(productId), created: true };
    });
  }

  async remove({ userId, productId }) {
    const removed = await this.queryExecutor.first(removeItemSql, {
      userId: this.userParameter(userId),
      productId: this.productParameter(productId)
    });
    if (!removed) {
      throw new NotFoundError(
        'Sản phẩm không có trong danh sách yêu thích.',
        'FAVORITE_NOT_FOUND'
      );
    }
    return { productId: String(productId) };
  }
}

module.exports = SqlFavoriteRepository;
