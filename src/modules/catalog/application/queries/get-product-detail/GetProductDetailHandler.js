const ProductNotFoundError =
  require(
    '../../../domain/errors/ProductNotFoundError'
  );

const CatalogPageDtoMapper =
  require(
    '../../mappers/CatalogPageDtoMapper'
  );

class GetProductDetailHandler {
  constructor(catalogReadRepository) {
    if (!catalogReadRepository) {
      throw new TypeError(
        'GetProductDetailHandler yêu cầu catalogReadRepository.'
      );
    }

    this.catalogReadRepository =
      catalogReadRepository;
  }

  async handle(query) {
    const product =
      await this.catalogReadRepository
        .findProductById(
          query.productId
        );

    if (!product) {
      throw new ProductNotFoundError(
        query.productId
      );
    }

    const [
      images,
      variants
    ] = await Promise.all([
      this.catalogReadRepository
        .findImagesByProductId(
          query.productId
        ),

      this.catalogReadRepository
        .findVariantsByProductId(
          query.productId
        )
    ]);

    return CatalogPageDtoMapper
      .toProductDetail({
        product,
        images,
        variants
      });
  }
}

module.exports =
  GetProductDetailHandler;