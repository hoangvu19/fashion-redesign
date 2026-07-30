const ReviewValidationError =
  require(
    '../../../domain/errors/ReviewValidationError'
  );

class GetProductReviewsQuery {
  constructor({
    productId,
    page = 1,
    pageSize = 10,
    rating = 0
  } = {}) {
    const normalizedProductId =
      String(productId || '')
        .trim();

    if (
      !/^\d+$/.test(
        normalizedProductId
      )
    ) {
      throw new ReviewValidationError(
        'ID sản phẩm không hợp lệ.',
        {
          productId:
            normalizedProductId
        }
      );
    }

    const parsedPage =
      Number.parseInt(
        String(page),
        10
      );

    const parsedPageSize =
      Number.parseInt(
        String(pageSize),
        10
      );

    const parsedRating =
      Number.parseInt(
        String(rating),
        10
      );

    this.productId =
      normalizedProductId;

    this.page =
      Number.isInteger(parsedPage) &&
      parsedPage > 0
        ? parsedPage
        : 1;

    this.pageSize =
      Number.isInteger(
        parsedPageSize
      ) &&
      parsedPageSize > 0
        ? Math.min(
            parsedPageSize,
            50
          )
        : 10;

    this.rating =
      Number.isInteger(
        parsedRating
      ) &&
      parsedRating >= 1 &&
      parsedRating <= 5
        ? parsedRating
        : 0;

    this.offset =
      (
        this.page - 1
      ) * this.pageSize;

    Object.freeze(this);
  }
}

module.exports =
  GetProductReviewsQuery;