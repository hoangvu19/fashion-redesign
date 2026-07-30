const AppError =
  require(
    '../../../../shared/domain/errors/AppError'
  );

class ReviewProductNotFoundError
  extends AppError {
  constructor(productId) {
    const normalizedProductId =
      String(productId);

    super({
      message:
        `Kh?ng t?m th?y s?n ph?m ${normalizedProductId}.`,

      statusCode:
        404,

      code:
        'PRODUCT_NOT_FOUND',

      details: {
        productId:
          normalizedProductId
      }
    });
  }
}

module.exports =
  ReviewProductNotFoundError;