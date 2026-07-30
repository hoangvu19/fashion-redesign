const ReviewWriteRepository =
  require(
    '../../../domain/repositories/ReviewWriteRepository'
  );

const findExistingReviewSql = `
SELECT TOP (1)
    CONVERT(
        VARCHAR(30),
        review.id_review
    ) AS id

FROM dbo.product_reviews AS review
WITH (
    UPDLOCK,
    HOLDLOCK
)

WHERE
    review.id_product =
    TRY_CONVERT(
        BIGINT,
        @productId
    )

    AND review.id_user =
    TRY_CONVERT(
        BIGINT,
        @userId
    );
`;

const findReviewableOrderItemSql = `
SELECT TOP (1)
    CONVERT(
        VARCHAR(30),
        item.id_order_item
    ) AS orderItemId,

    orders.id_order AS orderId

FROM dbo.orders AS orders
WITH (
    UPDLOCK,
    HOLDLOCK
)

INNER JOIN dbo.order_items AS item
    ON item.id_order =
       orders.id_order

INNER JOIN dbo.product_variants AS variant
    ON variant.id_variant =
       item.id_variant

WHERE
    orders.id_user =
    TRY_CONVERT(
        BIGINT,
        @userId
    )

    AND variant.id_product =
    TRY_CONVERT(
        BIGINT,
        @productId
    )

    AND orders.order_status =
        'DELIVERED'

    AND orders.payment_status =
        'PAID'

    AND ISNULL(
        item.is_reviewed,
        0
    ) = 0

ORDER BY
    orders.updated_at DESC,
    orders.created_at DESC,
    item.id_order_item DESC;
`;

const createReviewSql = `
INSERT INTO dbo.product_reviews (
    id_product,
    id_user,
    id_order,
    rating_review,
    body_review,
    created_at
)
OUTPUT
    CONVERT(
        VARCHAR(30),
        inserted.id_review
    ) AS id,

    CONVERT(
        VARCHAR(30),
        inserted.id_product
    ) AS productId,

    CONVERT(
        VARCHAR(30),
        inserted.id_user
    ) AS userId,

    inserted.id_order AS orderId,
    inserted.rating_review AS rating,
    inserted.body_review AS body,
    inserted.created_at AS createdAt
VALUES (
    TRY_CONVERT(
        BIGINT,
        @productId
    ),

    TRY_CONVERT(
        BIGINT,
        @userId
    ),

    @orderId,
    @rating,
    @body,
    SYSDATETIME()
);
`;

const createReviewImageSql = `
INSERT INTO dbo.review_images (
    id_review,
    url_review_image
)
OUTPUT
    CONVERT(
        VARCHAR(30),
        inserted.id_review_image
    ) AS id,

    inserted.url_review_image AS url
VALUES (
    TRY_CONVERT(
        BIGINT,
        @reviewId
    ),

    @imageUrl
);
`;

const markOrderItemReviewedSql = `
UPDATE dbo.order_items
SET
    is_reviewed = 1
WHERE
    id_order_item =
    TRY_CONVERT(
        BIGINT,
        @orderItemId
    );
`;

class SqlReviewWriteRepository
  extends ReviewWriteRepository {
  constructor(
    queryExecutor,
    transactionManager
  ) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlReviewWriteRepository yêu cầu queryExecutor.'
      );
    }

    if (!transactionManager) {
      throw new TypeError(
        'SqlReviewWriteRepository yêu cầu transactionManager.'
      );
    }

    this.queryExecutor =
      queryExecutor;

    this.transactionManager =
      transactionManager;
  }

  async createReview(command) {
    return this.transactionManager.run(
      async transaction => {
        const context = {
          transaction
        };

        const existingReview =
          await this.queryExecutor.first(
            findExistingReviewSql,
            {
              productId:
                command.productId,

              userId:
                command.userId
            },
            context
          );

        if (existingReview) {
          return {
            status:
              'CONFLICT'
          };
        }

        const orderItem =
          await this.queryExecutor.first(
            findReviewableOrderItemSql,
            {
              productId:
                command.productId,

              userId:
                command.userId
            },
            context
          );

        if (!orderItem) {
          return {
            status:
              'NOT_ALLOWED'
          };
        }

        const review =
          await this.queryExecutor.first(
            createReviewSql,
            {
              productId:
                command.productId,

              userId:
                command.userId,

              orderId:
                orderItem.orderId,

              rating:
                command.rating,

              body:
                command.body
            },
            context
          );

        const createdImages =
          [];

        for (
          const imageUrl of
          command.images
        ) {
          const image =
            await this.queryExecutor.first(
              createReviewImageSql,
              {
                reviewId:
                  review.id,

                imageUrl
              },
              context
            );

          createdImages.push(
            image
          );
        }

        await this.queryExecutor.execute(
          markOrderItemReviewedSql,
          {
            orderItemId:
              orderItem.orderItemId
          },
          context
        );

        return {
          status:
            'CREATED',

          review,

          images:
            createdImages
        };
      }
    );
  }
}

module.exports =
  SqlReviewWriteRepository;