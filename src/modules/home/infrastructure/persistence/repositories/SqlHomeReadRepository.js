const HomeReadRepository = require(
  '../../../domain/repositories/HomeReadRepository'
);

const findActiveBannersSql = `
SELECT
    CONVERT(
        VARCHAR(30),
        banner.id_banner
    ) AS id,

    banner.title_banner AS title,

    banner.image_url_banner
        AS imageUrl,

    banner.image_url_banner
        AS mobileImageUrl,

    COALESCE(
        NULLIF(
            banner.title_banner,
            ''
        ),
        N'Banner ZanyShop'
    ) AS altText,

    banner.redirect_url
        AS redirectUrl,

    ISNULL(
        banner.sort_order,
        0
    ) AS sortOrder

FROM dbo.banners AS banner

WHERE
    ISNULL(
        banner.is_active,
        1
    ) = 1

ORDER BY
    ISNULL(
        banner.sort_order,
        0
    ),
    banner.id_banner;
`;

const findCategoriesSql = `
SELECT TOP (@categoryLimit)
    CONVERT(
        VARCHAR(30),
        category.id_category
    ) AS id,

    CASE
        WHEN category.id_parent_category
             IS NULL
            THEN NULL
        ELSE CONVERT(
            VARCHAR(30),
            category.id_parent_category
        )
    END AS parentId,

    category.name_category AS name,
    category.slug_category AS slug,

    category.accent_color
        AS accentColor,

    category.image_url_category
        AS imageUrl,

    ISNULL(
        category.display_order_cat,
        0
    ) AS displayOrder

FROM dbo.categories AS category

WHERE
    ISNULL(
        category.is_active,
        1
    ) = 1

ORDER BY
    ISNULL(
        category.display_order_cat,
        0
    ),
    category.id_category;
`;

const findProductsSql = `
SELECT TOP (@sectionLimit)
    CONVERT(
        VARCHAR(30),
        product.id_product
    ) AS id,

    product.base_name_product
        AS name,

    product.segment_product
        AS segment,

    product.description_product
        AS description,

    COALESCE(
        NULLIF(
            product.image_url_product,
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

    CASE
        WHEN
            priceData.originalPrice >
            priceData.price
        THEN CAST(
            (
                (
                    priceData.originalPrice -
                    priceData.price
                ) * 100.0
            )
            /
            NULLIF(
                priceData.originalPrice,
                0
            )
            AS DECIMAL(10, 2)
        )
        ELSE 0
    END AS discountPercent,

    CONVERT(
        VARCHAR(30),
        category.id_category
    ) AS categoryId,

    category.name_category
        AS categoryName,

    category.slug_category
        AS categorySlug,

    CONVERT(
        VARCHAR(30),
        vendor.id_vendor
    ) AS vendorId,

    vendor.name_vendor
        AS vendorName,

    vendor.slug_vendor
        AS vendorSlug,

    vendor.city_vendor
        AS vendorCity,

    vendor.rating_vendor
        AS vendorRating,

    vendor.logo_url_vendor
        AS vendorLogoUrl,

    product.created_at
        AS createdAt

FROM dbo.products AS product

INNER JOIN dbo.categories AS category
    ON category.id_category =
       product.id_category

INNER JOIN dbo.vendors AS vendor
    ON vendor.id_vendor =
       product.id_vendor

OUTER APPLY (
    SELECT TOP (1)
        productImage.url_image
            AS imageUrl

    FROM dbo.product_images
        AS productImage

    WHERE
        productImage.id_product =
        product.id_product

    ORDER BY
        ISNULL(
            productImage.sort_order,
            0
        ),
        productImage.id_product_image
) AS imageData

OUTER APPLY (
    SELECT
        MIN(
            variant.price_variant
        ) AS price,

        MAX(
            variant.original_price_variant
        ) AS originalPrice,

        SUM(
            ISNULL(
                variant.sold_variant,
                0
            )
        ) AS sold

    FROM dbo.product_variants
        AS variant

    WHERE
        variant.id_product =
        product.id_product

        AND ISNULL(
            variant.is_deleted,
            0
        ) = 0
) AS priceData

OUTER APPLY (
    SELECT
        CAST(
            AVG(
                CAST(
                    review.rating_review
                    AS DECIMAL(10, 2)
                )
            )
            AS DECIMAL(10, 2)
        ) AS rating,

        COUNT_BIG(*)
            AS reviewCount

    FROM dbo.product_reviews
        AS review

    WHERE
        review.id_product =
        product.id_product
) AS reviewData

WHERE
    product.status_product =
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

    AND priceData.price
        IS NOT NULL

    AND (
        @section <> 'sale'

        OR priceData.originalPrice >
           priceData.price
    )

ORDER BY
    CASE
        WHEN @section = 'newest'
            THEN product.created_at
    END DESC,

    CASE
        WHEN @section = 'bestSeller'
            THEN ISNULL(
                priceData.sold,
                0
            )
    END DESC,

    CASE
        WHEN @section = 'sale'
            THEN
                ISNULL(
                    priceData.originalPrice,
                    0
                )
                -
                ISNULL(
                    priceData.price,
                    0
                )
    END DESC,

    CASE
        WHEN @section = 'trending'
            THEN
                ISNULL(
                    priceData.sold,
                    0
                ) * 2
                +
                CONVERT(
                    BIGINT,
                    ISNULL(
                        reviewData.reviewCount,
                        0
                    )
                ) * 5
                +
                CONVERT(
                    BIGINT,
                    ISNULL(
                        reviewData.rating,
                        0
                    ) * 10
                )
    END DESC,

    product.created_at DESC,
    product.id_product DESC;
`;

const findFeaturedVendorsSql = `
SELECT TOP (@vendorLimit)
    CONVERT(
        VARCHAR(30),
        vendor.id_vendor
    ) AS id,

    vendor.name_vendor
        AS name,

    vendor.slug_vendor
        AS slug,

    vendor.city_vendor
        AS city,

    vendor.rating_vendor
        AS rating,

    vendor.logo_url_vendor
        AS logoUrl,

    COUNT_BIG(
        DISTINCT product.id_product
    ) AS activeProductCount,

    ISNULL(
        SUM(
            ISNULL(
                saleData.sold,
                0
            )
        ),
        0
    ) AS totalSold

FROM dbo.vendors AS vendor

LEFT JOIN dbo.products AS product
    ON product.id_vendor =
       vendor.id_vendor

    AND product.status_product =
        'ACTIVE'

    AND ISNULL(
        product.is_deleted,
        0
    ) = 0

OUTER APPLY (
    SELECT
        SUM(
            ISNULL(
                variant.sold_variant,
                0
            )
        ) AS sold

    FROM dbo.product_variants
        AS variant

    WHERE
        variant.id_product =
        product.id_product

        AND ISNULL(
            variant.is_deleted,
            0
        ) = 0
) AS saleData

WHERE
    vendor.status_vendor =
        'APPROVED'

    AND ISNULL(
        vendor.is_deleted,
        0
    ) = 0

GROUP BY
    vendor.id_vendor,
    vendor.name_vendor,
    vendor.slug_vendor,
    vendor.city_vendor,
    vendor.rating_vendor,
    vendor.logo_url_vendor

ORDER BY
    ISNULL(
        vendor.rating_vendor,
        0
    ) DESC,

    ISNULL(
        SUM(
            ISNULL(
                saleData.sold,
                0
            )
        ),
        0
    ) DESC;
`;

class SqlHomeReadRepository
  extends HomeReadRepository {
  constructor(queryExecutor) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlHomeReadRepository yêu cầu queryExecutor.'
      );
    }

    this.queryExecutor =
      queryExecutor;
  }

  async findActiveBanners() {
    return this.queryExecutor.many(
      findActiveBannersSql
    );
  }

  async findCategories(
    categoryLimit = 18
  ) {
    return this.queryExecutor.many(
      findCategoriesSql,
      {
        categoryLimit
      }
    );
  }

  async findProducts(
    section,
    sectionLimit
  ) {
    return this.queryExecutor.many(
      findProductsSql,
      {
        section,
        sectionLimit
      }
    );
  }

  async findNewestProducts(
    sectionLimit
  ) {
    return this.findProducts(
      'newest',
      sectionLimit
    );
  }

  async findBestSellerProducts(
    sectionLimit
  ) {
    return this.findProducts(
      'bestSeller',
      sectionLimit
    );
  }

  async findSaleProducts(
    sectionLimit
  ) {
    return this.findProducts(
      'sale',
      sectionLimit
    );
  }

  async findTrendingProducts(
    sectionLimit
  ) {
    return this.findProducts(
      'trending',
      sectionLimit
    );
  }

  async findFeaturedVendors(
    vendorLimit
  ) {
    return this.queryExecutor.many(
      findFeaturedVendorsSql,
      {
        vendorLimit
      }
    );
  }
}

module.exports =
  SqlHomeReadRepository;