const CatalogPageDtoMapper =
  require(
    '../../mappers/CatalogPageDtoMapper'
  );

class GetCatalogPageHandler {
  constructor(catalogReadRepository) {
    if (!catalogReadRepository) {
      throw new TypeError(
        'GetCatalogPageHandler yêu cầu catalogReadRepository.'
      );
    }

    this.catalogReadRepository =
      catalogReadRepository;
  }

  async handle(query) {
    const [
      rows,
      total,
      categories
    ] = await Promise.all([
      this.catalogReadRepository
        .findProducts(query),

      this.catalogReadRepository
        .countProducts(query),

      this.catalogReadRepository
        .findCategories()
    ]);

    return CatalogPageDtoMapper
      .toCatalogPage({
        rows,
        categories,
        total,
        query
      });
  }
}

module.exports =
  GetCatalogPageHandler;