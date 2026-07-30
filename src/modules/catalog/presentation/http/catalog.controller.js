const GetCatalogPageQuery = require(
  '../../application/queries/get-catalog-page/GetCatalogPageQuery'
);

const GetProductDetailQuery = require(
  '../../application/queries/get-product-detail/GetProductDetailQuery'
);

const {
  presentCatalogPage,
  presentProductDetail
} = require(
  './catalog.presenter'
);

class CatalogController {
  constructor(queryBus) {
    if (!queryBus) {
      throw new TypeError(
        'CatalogController yêu cầu queryBus.'
      );
    }

    this.queryBus =
      queryBus;

    this.getCatalogPage =
      this.getCatalogPage.bind(this);

    this.getProductDetail =
      this.getProductDetail.bind(this);
  }

  async getCatalogPage(
    request,
    response,
    next
  ) {
    try {
      const query =
        new GetCatalogPageQuery({
          page:
            request.query.page,

          pageSize:
            request.query.pageSize ||
            request.query.limit,

          category:
            request.query.category,

          segment:
            request.query.segment,

          search:
            request.query.search ||
            request.query.q,

          sort:
            request.query.sort
        });

      const result =
        await this.queryBus.execute(
          query
        );

      return response
        .status(200)
        .json(
          presentCatalogPage(
            result
          )
        );
    }
    catch (error) {
      return next(error);
    }
  }

  async getProductDetail(
    request,
    response,
    next
  ) {
    try {
      const query =
        new GetProductDetailQuery({
          productId:
            request.params.productId
        });

      const result =
        await this.queryBus.execute(
          query
        );

      return response
        .status(200)
        .json(
          presentProductDetail(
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
  CatalogController;