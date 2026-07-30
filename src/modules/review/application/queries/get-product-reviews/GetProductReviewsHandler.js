const ReviewProductNotFoundError =
  require(
    '../../../domain/errors/ReviewProductNotFoundError'
  );

const ProductReviewsDtoMapper =
  require(
    '../../mappers/ProductReviewsDtoMapper'
  );

class GetProductReviewsHandler {
  constructor(reviewReadRepository) {
    if (!reviewReadRepository) {
      throw new TypeError(
        'GetProductReviewsHandler yêu cầu reviewReadRepository.'
      );
    }

    this.reviewReadRepository =
      reviewReadRepository;
  }

  async handle(query) {
    const productExists =
      await this.reviewReadRepository
        .productExists(
          query.productId
        );

    if (!productExists) {
      throw new ReviewProductNotFoundError(
        query.productId
      );
    }

    const [
      rows,
      images,
      total,
      summary
    ] = await Promise.all([
      this.reviewReadRepository
        .findReviews(query),

      this.reviewReadRepository
        .findImages(
          query.productId
        ),

      this.reviewReadRepository
        .countReviews(query),

      this.reviewReadRepository
        .findSummary(
          query.productId
        )
    ]);

    return ProductReviewsDtoMapper
      .toReviewsPage({
        query,
        rows,
        images,
        total,
        summary
      });
  }
}

module.exports =
  GetProductReviewsHandler;