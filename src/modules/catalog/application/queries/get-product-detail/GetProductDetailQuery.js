const CatalogValidationError =
  require(
    '../../../domain/errors/CatalogValidationError'
  );

class GetProductDetailQuery {
  constructor({
    productId
  } = {}) {
    const normalizedProductId =
      String(productId || '')
        .trim();

    if (
      !/^\d+$/.test(
        normalizedProductId
      )
    ) {
      throw new CatalogValidationError(
        'ID sản phẩm không hợp lệ.',
        {
          productId:
            normalizedProductId
        }
      );
    }

    this.productId =
      normalizedProductId;

    Object.freeze(this);
  }
}

module.exports =
  GetProductDetailQuery;