const GetProductReviewsQuery =
  require(
    '../../application/queries/get-product-reviews/GetProductReviewsQuery'
  );

const CreateProductReviewCommand =
  require(
    '../../application/commands/create-product-review/CreateProductReviewCommand'
  );

const {
  presentProductReviews,
  presentCreatedReview
} = require(
  './review.presenter'
);

class ReviewController {
  constructor(
    queryBus,
    commandBus
  ) {
    if (!queryBus) {
      throw new TypeError(
        'ReviewController yêu cầu queryBus.'
      );
    }

    if (!commandBus) {
      throw new TypeError(
        'ReviewController yêu cầu commandBus.'
      );
    }

    this.queryBus =
      queryBus;

    this.commandBus =
      commandBus;

    this.getProductReviews =
      this.getProductReviews.bind(
        this
      );

    this.createProductReview =
      this.createProductReview.bind(
        this
      );
  }

  async getProductReviews(
    request,
    response,
    next
  ) {
    try {
      const query =
        new GetProductReviewsQuery({
          productId:
            request.params.productId,

          page:
            request.query.page,

          pageSize:
            request.query.pageSize ||
            request.query.limit,

          rating:
            request.query.rating
        });

      const result =
        await this.queryBus.execute(
          query
        );

      return response
        .status(200)
        .json(
          presentProductReviews(
            result
          )
        );
    }
    catch (error) {
      return next(error);
    }
  }

  async createProductReview(
    request,
    response,
    next
  ) {
    try {
      const requestBody =
        request.body || {};

      const command =
        new CreateProductReviewCommand({
          productId:
            request.params.productId,

          userId:
            request.user?.id,

          rating:
            requestBody.rating ??
            requestBody.ratingReview,

          body:
            requestBody.body ??
            requestBody.content ??
            requestBody.bodyReview,

          images:
            requestBody.images ??
            requestBody.imageUrls ??
            []
        });

      const result =
        await this.commandBus.execute(
          command
        );

      return response
        .status(201)
        .json(
          presentCreatedReview(
            result
          )
        );
    }
    catch (error) {
      return next(error);
    }
  }
}

module.exports =
  ReviewController;