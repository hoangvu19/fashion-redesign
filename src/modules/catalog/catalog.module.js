const GetCatalogPageQuery = require(
  './application/queries/get-catalog-page/GetCatalogPageQuery'
);

const GetCatalogPageHandler = require(
  './application/queries/get-catalog-page/GetCatalogPageHandler'
);

const GetProductDetailQuery = require(
  './application/queries/get-product-detail/GetProductDetailQuery'
);

const GetProductDetailHandler = require(
  './application/queries/get-product-detail/GetProductDetailHandler'
);

const SqlCatalogReadRepository = require(
  './infrastructure/persistence/repositories/SqlCatalogReadRepository'
);

const CatalogController = require(
  './presentation/http/catalog.controller'
);

const createCatalogRouter = require(
  './presentation/http/catalog.routes'
);

function registerCatalogModule(
  container
) {
  if (!container) {
    throw new TypeError(
      'registerCatalogModule yêu cầu container.'
    );
  }

  const queryBus =
    container.resolve(
      'queryBus'
    );

  const queryExecutor =
    container.resolve(
      'queryExecutor'
    );

  const catalogReadRepository =
    new SqlCatalogReadRepository(
      queryExecutor
    );

  const getCatalogPageHandler =
    new GetCatalogPageHandler(
      catalogReadRepository
    );

  const getProductDetailHandler =
    new GetProductDetailHandler(
      catalogReadRepository
    );

  queryBus.register(
    GetCatalogPageQuery.name,
    getCatalogPageHandler
  );

  queryBus.register(
    GetProductDetailQuery.name,
    getProductDetailHandler
  );

  const catalogController =
    new CatalogController(
      queryBus
    );

  const catalogRouter =
    createCatalogRouter(
      catalogController
    );

  container.register(
    'catalogReadRepository',
    catalogReadRepository
  );

  container.register(
    'getCatalogPageHandler',
    getCatalogPageHandler
  );

  container.register(
    'getProductDetailHandler',
    getProductDetailHandler
  );

  container.register(
    'catalogController',
    catalogController
  );

  container.register(
    'catalogRouter',
    catalogRouter
  );

  container.register(
    'productRouter',
    catalogRouter
  );

  return {
    catalogReadRepository,
    getCatalogPageHandler,
    getProductDetailHandler,
    catalogController,
    catalogRouter,
    productRouter:
      catalogRouter
  };
}

module.exports =
  registerCatalogModule;