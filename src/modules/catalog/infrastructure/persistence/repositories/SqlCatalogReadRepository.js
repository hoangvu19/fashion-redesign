const CatalogReadRepository = require(
  '../../../domain/repositories/CatalogReadRepository'
);

const findCategoriesSql = `
SELECT
    CONVERT(
        VARCHAR(30),
        c.id_category
    ) AS id,

    CASE
        WHEN c.id_parent_category
             IS NULL
            THEN NULL
        ELSE CONVERT(
            VARCHAR(30),
            c.id_parent_category
        )
    END AS parentId,

    c.name_category AS name,
    c.slug_category AS slug,
    c.accent_color AS accentColor,

    (
        SELECT COUNT_BIG(*)

        FROM dbo.products AS product

        INNER JOIN dbo.vendors AS vendor
            ON vendor.id_vendor =
               product.id_vendor

        WHERE
            product.id_category =
            c.id_category

            AND product.status_product =
                'ACTIVE'

            AND ISNULL(
                product.is_deleted,
                0
            ) = 0

            AND vendor.status_vendor =
                'APPROVED'

            AND ISNULL(
                vendor.is_deleted,
                0
            ) = 0
    ) AS productCount

FROM dbo.categories AS c

ORDER BY
    ISNULL(
        c.display_order_cat,
        0
    ),
    c.id_category;
`;

const productSelectSql = `
SELECT
    CONVERT(
        VARCHAR(30),
        p.id_product
    ) AS id,

    p.base_name_product AS name,
    p.segment_product AS segment,
    p.description_product AS description,

    COALESCE(
        NULLIF(
            p.image_url_product,
            ''
        ),
        imageData.imageUrl
    ) AS imageUrl,

    priceData.price,
    priceData.originalPrice,

    ISNULL(
        priceData.sold,
        0
    ) AS sold,

    ISNULL(
        reviewData.rating,
        0
    ) AS rating,

    ISNULL(
        reviewData.reviewCount,
        0
    ) AS reviewCount,

    CONVERT(
        VARCHAR(30),
        c.id_category
    ) AS categoryId,

    c.name_category AS categoryName,
    c.slug_category AS categorySlug,

    CONVERT(
        VARCHAR(30),
        v.id_vendor
    ) AS vendorId,

    v.name_vendor AS vendorName,
    v.slug_vendor AS vendorSlug,
    v.city_vendor AS vendorCity,
    v.rating_vendor AS vendorRating,
    v.logo_url_vendor AS vendorLogoUrl,

    CASE
        WHEN brand.id_brand IS NULL
            THEN NULL
        ELSE CONVERT(
            VARCHAR(30),
            brand.id_brand
        )
    END AS brandId,

    brand.name_brand AS brandName,
    brand.slug_brand AS brandSlug,
    brand.logo_brand AS brandLogoUrl,

    p.created_at AS createdAt

FROM dbo.products AS p

INNER JOIN dbo.categories AS c
    ON c.id_category =
       p.id_category

INNER JOIN dbo.vendors AS v
    ON v.id_vendor =
       p.id_vendor

LEFT JOIN dbo.brands AS brand
    ON brand.id_brand =
       p.id_brand

OUTER APPLY (
    SELECT TOP (1)
        pi.url_image AS imageUrl

    FROM dbo.product_images AS pi

    WHERE
        pi.id_product =
        p.id_product

    ORDER BY
        ISNULL(
            pi.sort_order,
            0
        ),
        pi.id_product_image
) AS imageData

OUTER APPLY (
    SELECT
        MIN(
            pv.price_variant
        ) AS price,

        MAX(
            pv.original_price_variant
        ) AS originalPrice,

        SUM(
            ISNULL(
                pv.sold_variant,
                0
            )
        ) AS sold

    FROM dbo.product_variants AS pv

    WHERE
        pv.id_product =
        p.id_product

        AND ISNULL(
            pv.is_deleted,
            0
        ) = 0
) AS priceData

OUTER APPLY (
    SELECT
        CAST(
            AVG(
                CAST(
                    pr.rating_review
                    AS DECIMAL(10, 2)
                )
            )
            AS DECIMAL(10, 2)
        ) AS rating,

        COUNT_BIG(*) AS reviewCount

    FROM dbo.product_reviews AS pr

    WHERE
        pr.id_product =
        p.id_product
) AS reviewData
`;

const findProductsSql = `
${productSelectSql}

WHERE
    p.status_product =
    'ACTIVE'

    AND ISNULL(
        p.is_deleted,
        0
    ) = 0

    AND v.status_vendor =
    'APPROVED'

    AND ISNULL(
        v.is_deleted,
        0
    ) = 0

    AND priceData.price
        IS NOT NULL

    AND (
        NULLIF(
            @category,
            ''
        ) IS NULL

        OR c.slug_category =
           @category

        OR CONVERT(
            VARCHAR(30),
            c.id_category
        ) = @category
    )

    AND (
        NULLIF(
            @segment,
            ''
        ) IS NULL

        OR p.segment_product =
           @segment
    )

    AND (
        NULLIF(
            @searchPattern,
            ''
        ) IS NULL

        OR p.base_name_product
           LIKE @searchPattern

        OR p.description_product
           LIKE @searchPattern

        OR c.name_category
           LIKE @searchPattern

        OR v.name_vendor
           LIKE @searchPattern
    )

ORDER BY
    CASE
        WHEN @sort = 'price_asc'
            THEN priceData.price
    END ASC,

    CASE
        WHEN @sort = 'price_desc'
            THEN priceData.price
    END DESC,

    CASE
        WHEN @sort = 'best_seller'
            THEN ISNULL(
                priceData.sold,
                0
            )
    END DESC,

    CASE
        WHEN @sort = 'rating'
            THEN ISNULL(
                reviewData.rating,
                0
            )
    END DESC,

    p.created_at DESC,
    p.id_product DESC

OFFSET @offset ROWS
FETCH NEXT @pageSize ROWS ONLY;
`;

const countProductsSql = `
SELECT
    COUNT_BIG(*) AS total

FROM dbo.products AS p

INNER JOIN dbo.categories AS c
    ON c.id_category =
       p.id_category

INNER JOIN dbo.vendors AS v
    ON v.id_vendor =
       p.id_vendor

WHERE
    p.status_product =
    'ACTIVE'

    AND ISNULL(
        p.is_deleted,
        0
    ) = 0

    AND v.status_vendor =
    'APPROVED'

    AND ISNULL(
        v.is_deleted,
        0
    ) = 0

    AND EXISTS (
        SELECT 1

        FROM dbo.product_variants AS pv

        WHERE
            pv.id_product =
            p.id_product

            AND ISNULL(
                pv.is_deleted,
                0
            ) = 0
    )

    AND (
        NULLIF(
            @category,
            ''
        ) IS NULL

        OR c.slug_category =
           @category

        OR CONVERT(
            VARCHAR(30),
            c.id_category
        ) = @category
    )

    AND (
        NULLIF(
            @segment,
            ''
        ) IS NULL

        OR p.segment_product =
           @segment
    )

    AND (
        NULLIF(
            @searchPattern,
            ''
        ) IS NULL

        OR p.base_name_product
           LIKE @searchPattern

        OR p.description_product
           LIKE @searchPattern

        OR c.name_category
           LIKE @searchPattern

        OR v.name_vendor
           LIKE @searchPattern
    );
`;

const findProductDetailSql = `
${productSelectSql}

WHERE
    p.id_product =
    TRY_CONVERT(
        BIGINT,
        @productId
    )

    AND p.status_product =
        'ACTIVE'

    AND ISNULL(
        p.is_deleted,
        0
    ) = 0

    AND v.status_vendor =
        'APPROVED'

    AND ISNULL(
        v.is_deleted,
        0
    ) = 0;
`;

const findProductImagesSql = `
SELECT
    CONVERT(
        VARCHAR(30),
        pi.id_product_image
    ) AS id,

    pi.url_image AS url,

    ISNULL(
        pi.sort_order,
        0
    ) AS sortOrder

FROM dbo.product_images AS pi

WHERE
    pi.id_product =
    TRY_CONVERT(
        BIGINT,
        @productId
    )

ORDER BY
    ISNULL(
        pi.sort_order,
        0
    ),
    pi.id_product_image;
`;

const findProductVariantsSql = `
SELECT
    pv.id_variant AS id,
    pv.variant_label AS label,
    pv.sku,
    pv.price_variant AS price,

    pv.original_price_variant
        AS originalPrice,

    ISNULL(
        pv.sold_variant,
        0
    ) AS sold

FROM dbo.product_variants AS pv

WHERE
    pv.id_product =
    TRY_CONVERT(
        BIGINT,
        @productId
    )

    AND ISNULL(
        pv.is_deleted,
        0
    ) = 0

ORDER BY
    pv.price_variant,
    pv.id_variant;
`;

class SqlCatalogReadRepository
  extends CatalogReadRepository {
  constructor(queryExecutor) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlCatalogReadRepository yêu cầu queryExecutor.'
      );
    }

    this.queryExecutor =
      queryExecutor;
  }

  createFilterParameters(query) {
    return {
      category:
        query.category,

      segment:
        query.segment,

      searchPattern:
        query.search
          ? `%${query.search}%`
          : '',

      sort:
        query.sort,

      offset:
        query.offset,

      pageSize:
        query.pageSize
    };
  }

  async findCategories() {
    return this.queryExecutor.many(
      findCategoriesSql
    );
  }

  async findProducts(query) {
    return this.queryExecutor.many(
      findProductsSql,
      this.createFilterParameters(
        query
      )
    );
  }

  async countProducts(query) {
    const result =
      await this.queryExecutor.first(
        countProductsSql,
        this.createFilterParameters(
          query
        )
      );

    return result?.total || 0;
  }

  async findProductById(productId) {
    return this.queryExecutor.first(
      findProductDetailSql,
      {
        productId
      }
    );
  }

  async findImagesByProductId(
    productId
  ) {
    return this.queryExecutor.many(
      findProductImagesSql,
      {
        productId
      }
    );
  }

  async findVariantsByProductId(
    productId
  ) {
    return this.queryExecutor.many(
      findProductVariantsSql,
      {
        productId
      }
    );
  }
}

module.exports =
  SqlCatalogReadRepository;