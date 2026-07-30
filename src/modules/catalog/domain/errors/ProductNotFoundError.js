const AppError =
  require(
    '../../../../shared/domain/errors/AppError'
  );

class ProductNotFoundError
  extends AppError {
  constructor(productId) {
    const normalizedProductId =
      String(productId);

    super({
      message:
        `Không tìm thấy sản phẩm ${normalizedProductId}.`,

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
  ProductNotFoundError;