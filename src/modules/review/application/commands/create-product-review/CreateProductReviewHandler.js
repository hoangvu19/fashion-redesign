const ReviewProductNotFoundError =
  require(
    '../../../domain/errors/ReviewProductNotFoundError'
  );

const ReviewConflictError =
  require(
    '../../../domain/errors/ReviewConflictError'
  );

const ReviewNotAllowedError =
  require(
    '../../../domain/errors/ReviewNotAllowedError'
  );

const ProductReviewsDtoMapper =
  require(
    '../../mappers/ProductReviewsDtoMapper'
  );

class CreateProductReviewHandler {
  constructor(
    reviewReadRepository,
    reviewWriteRepository
  ) {
    if (!reviewReadRepository) {
      throw new TypeError(
        'CreateProductReviewHandler yêu cầu reviewReadRepository.'
      );
    }

    if (!reviewWriteRepository) {
      throw new TypeError(
        'CreateProductReviewHandler yêu cầu reviewWriteRepository.'
      );
    }

    this.reviewReadRepository =
      reviewReadRepository;

    this.reviewWriteRepository =
      reviewWriteRepository;
  }

  async handle(command) {
    const productExists =
      await this.reviewReadRepository
        .productExists(
          command.productId
        );

    if (!productExists) {
      throw new ReviewProductNotFoundError(
        command.productId
      );
    }

    const result =
      await this.reviewWriteRepository
        .createReview(command);

    if (
      result.status ===
      'CONFLICT'
    ) {
      throw new ReviewConflictError();
    }

    if (
      result.status ===
      'NOT_ALLOWED'
    ) {
      throw new ReviewNotAllowedError();
    }

    return ProductReviewsDtoMapper
      .toCreatedReview({
        review:
          result.review,

        images:
          result.images
      });
  }
}

module.exports =
  CreateProductReviewHandler;