const GetHomePageQuery = require(
  './application/queries/get-home-page/GetHomePageQuery'
);

const GetHomePageHandler = require(
  './application/queries/get-home-page/GetHomePageHandler'
);

const SqlHomeReadRepository = require(
  './infrastructure/persistence/repositories/SqlHomeReadRepository'
);

const HomeController = require(
  './presentation/http/home.controller'
);

const createHomeRouter = require(
  './presentation/http/home.routes'
);

function registerHomeModule(
  container
) {
  if (!container) {
    throw new TypeError(
      'registerHomeModule yêu cầu container.'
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

  const homeReadRepository =
    new SqlHomeReadRepository(
      queryExecutor
    );

  const getHomePageHandler =
    new GetHomePageHandler(
      homeReadRepository
    );

  queryBus.register(
    GetHomePageQuery.name,
    getHomePageHandler
  );

  const homeController =
    new HomeController(
      queryBus
    );

  const homeRouter =
    createHomeRouter(
      homeController
    );

  container.register(
    'homeReadRepository',
    homeReadRepository
  );

  container.register(
    'getHomePageHandler',
    getHomePageHandler
  );

  container.register(
    'homeController',
    homeController
  );

  container.register(
    'homeRouter',
    homeRouter
  );

  return {
    homeReadRepository,
    getHomePageHandler,
    homeController,
    homeRouter
  };
}

module.exports =
  registerHomeModule;