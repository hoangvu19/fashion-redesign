const ReviewReadRepository =
  require(
    '../../../domain/repositories/ReviewReadRepository'
  );

const productExistsSql = `
SELECT TOP (1)
    CONVERT(
        VARCHAR(30),
        p.id_product
    ) AS id

FROM dbo.products AS p

WHERE
    p.id_product =
    TRY_CONVERT(
        BIGINT,
        @productId
    )

    AND ISNULL(
        p.is_deleted,
        0
    ) = 0;
`;

const findReviewsSql = `
SELECT
    CONVERT(
        VARCHAR(30),
        review.id_review
    ) AS id,

    CONVERT(
        VARCHAR(30),
        review.id_product
    ) AS productId,

    CONVERT(
        VARCHAR(30),
        review.id_user
    ) AS userId,

    review.id_order AS orderId,
    review.rating_review AS rating,
    review.body_review AS body,
    review.created_at AS createdAt,

    users.full_name AS fullName,
    users.avatar_url AS avatarUrl

FROM dbo.product_reviews AS review

INNER JOIN dbo.users AS users
    ON users.id_user =
       review.id_user

WHERE
    review.id_product =
    TRY_CONVERT(
        BIGINT,
        @productId
    )

    AND (
        @rating = 0
        OR review.rating_review =
           @rating
    )

ORDER BY
    review.created_at DESC,
    review.id_review DESC

OFFSET @offset ROWS
FETCH NEXT @pageSize ROWS ONLY;
`;

const countReviewsSql = `
SELECT
    COUNT_BIG(*) AS total

FROM dbo.product_reviews AS review

WHERE
    review.id_product =
    TRY_CONVERT(
        BIGINT,
        @productId
    )

    AND (
        @rating = 0
        OR review.rating_review =
           @rating
    );
`;

const findSummarySql = `
SELECT
    COUNT_BIG(*) AS totalReviews,

    CAST(
        ISNULL(
            AVG(
                CAST(
                    review.rating_review
                    AS DECIMAL(10, 2)
                )
            ),
            0
        )
        AS DECIMAL(10, 2)
    ) AS averageRating,

    SUM(
        CASE
            WHEN review.rating_review = 5
                THEN 1
            ELSE 0
        END
    ) AS fiveStarCount,

    SUM(
        CASE
            WHEN review.rating_review = 4
                THEN 1
            ELSE 0
        END
    ) AS fourStarCount,

    SUM(
        CASE
            WHEN review.rating_review = 3
                THEN 1
            ELSE 0
        END
    ) AS threeStarCount,

    SUM(
        CASE
            WHEN review.rating_review = 2
                THEN 1
            ELSE 0
        END
    ) AS twoStarCount,

    SUM(
        CASE
            WHEN review.rating_review = 1
                THEN 1
            ELSE 0
        END
    ) AS oneStarCount

FROM dbo.product_reviews AS review

WHERE
    review.id_product =
    TRY_CONVERT(
        BIGINT,
        @productId
    );
`;

const findImagesSql = `
SELECT
    CONVERT(
        VARCHAR(30),
        image.id_review_image
    ) AS id,

    CONVERT(
        VARCHAR(30),
        image.id_review
    ) AS reviewId,

    image.url_review_image AS url

FROM dbo.review_images AS image

INNER JOIN dbo.product_reviews AS review
    ON review.id_review =
       image.id_review

WHERE
    review.id_product =
    TRY_CONVERT(
        BIGINT,
        @productId
    )

ORDER BY
    image.id_review,
    image.id_review_image;
`;

class SqlReviewReadRepository
  extends ReviewReadRepository {
  constructor(queryExecutor) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlReviewReadRepository yêu cầu queryExecutor.'
      );
    }

    this.queryExecutor =
      queryExecutor;
  }

  async productExists(productId) {
    const row =
      await this.queryExecutor.first(
        productExistsSql,
        {
          productId
        }
      );

    return Boolean(row);
  }

  async findReviews(query) {
    return this.queryExecutor.many(
      findReviewsSql,
      {
        productId:
          query.productId,

        rating:
          query.rating,

        offset:
          query.offset,

        pageSize:
          query.pageSize
      }
    );
  }

  async countReviews(query) {
    const result =
      await this.queryExecutor.first(
        countReviewsSql,
        {
          productId:
            query.productId,

          rating:
            query.rating
        }
      );

    return result?.total || 0;
  }

  async findSummary(productId) {
    return this.queryExecutor.first(
      findSummarySql,
      {
        productId
      }
    );
  }

  async findImages(productId) {
    return this.queryExecutor.many(
      findImagesSql,
      {
        productId
      }
    );
  }
}

module.exports =
  SqlReviewReadRepository;