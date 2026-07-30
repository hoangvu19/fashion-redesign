const ProductReviewsResponseDto =
  require(
    '../dto/ProductReviewsResponseDto'
  );

const CreateProductReviewResponseDto =
  require(
    '../dto/CreateProductReviewResponseDto'
  );

function toNumber(
  value,
  fallback = 0
) {
  const number =
    Number(value);

  return Number.isFinite(number)
    ? number
    : fallback;
}

function toIsoDate(value) {
  if (!value) {
    return null;
  }

  const date =
    value instanceof Date
      ? value
      : new Date(value);

  return Number.isNaN(
    date.getTime()
  )
    ? null
    : date.toISOString();
}

class ProductReviewsDtoMapper {
  static toReviewsPage({
    query,
    rows,
    images,
    total,
    summary
  }) {
    const imagesByReview =
      new Map();

    for (const image of images) {
      const reviewId =
        String(image.reviewId);

      if (
        !imagesByReview.has(
          reviewId
        )
      ) {
        imagesByReview.set(
          reviewId,
          []
        );
      }

      imagesByReview
        .get(reviewId)
        .push({
          id:
            String(image.id),

          url:
            image.url
        });
    }

    const totalItems =
      toNumber(total);

    return new ProductReviewsResponseDto({
      productId:
        String(query.productId),

      summary: {
        averageRating:
          toNumber(
            summary?.averageRating
          ),

        totalReviews:
          toNumber(
            summary?.totalReviews
          ),

        ratingDistribution: {
          5:
            toNumber(
              summary?.fiveStarCount
            ),

          4:
            toNumber(
              summary?.fourStarCount
            ),

          3:
            toNumber(
              summary?.threeStarCount
            ),

          2:
            toNumber(
              summary?.twoStarCount
            ),

          1:
            toNumber(
              summary?.oneStarCount
            )
        }
      },

      items:
        rows.map(
          row => ({
            id:
              String(row.id),

            productId:
              String(row.productId),

            orderId:
              row.orderId || null,

            rating:
              toNumber(row.rating),

            body:
              row.body,

            createdAt:
              toIsoDate(
                row.createdAt
              ),

            author: {
              id:
                String(row.userId),

              fullName:
                row.fullName,

              avatarUrl:
                row.avatarUrl ||
                null
            },

            images:
              imagesByReview.get(
                String(row.id)
              ) || []
          })
        ),

      pagination: {
        page:
          query.page,

        pageSize:
          query.pageSize,

        totalItems,

        totalPages:
          totalItems === 0
            ? 0
            : Math.ceil(
                totalItems /
                query.pageSize
              ),

        hasPreviousPage:
          query.page > 1,

        hasNextPage:
          (
            query.page *
            query.pageSize
          ) < totalItems
      },

      filter: {
        rating:
          query.rating === 0
            ? null
            : query.rating
      }
    });
  }

  static toCreatedReview({
    review,
    images
  }) {
    return new CreateProductReviewResponseDto({
      id:
        String(review.id),

      productId:
        String(review.productId),

      userId:
        String(review.userId),

      orderId:
        review.orderId || null,

      rating:
        toNumber(review.rating),

      body:
        review.body,

      images:
        images.map(
          image => ({
            id:
              String(image.id),

            url:
              image.url
          })
        ),

      createdAt:
        toIsoDate(
          review.createdAt
        )
    });
  }
}

module.exports =
  ProductReviewsDtoMapper;