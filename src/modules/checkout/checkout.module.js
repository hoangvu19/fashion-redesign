const SqlCheckoutReadRepository = require(
  './infrastructure/persistence/repositories/SqlCheckoutReadRepository'
);

const GetCheckoutSummaryQuery = require(
  './application/queries/get-checkout-summary/GetCheckoutSummaryQuery'
);

const GetCheckoutSummaryHandler = require(
  './application/queries/get-checkout-summary/GetCheckoutSummaryHandler'
);

const CheckoutController = require(
  './presentation/http/checkout.controller'
);

const createCheckoutRouter = require(
  './presentation/http/checkout.routes'
);

function registerCheckoutModule(
  container
) {
  if (
    !container ||
    typeof container.resolve !==
      'function' ||
    typeof container.register !==
      'function'
  ) {
    throw new TypeError(
      'registerCheckoutModule yêu cầu container hợp lệ.'
    );
  }

  const queryExecutor =
    container.resolve(
      'queryExecutor'
    );

  const queryBus =
    container.resolve(
      'queryBus'
    );

  const authenticate =
    container.resolve(
      'authenticate'
    );

  const checkoutReadRepository =
    new SqlCheckoutReadRepository(
      queryExecutor
    );

  const getCheckoutSummaryHandler =
    new GetCheckoutSummaryHandler(
      checkoutReadRepository
    );

  queryBus.register(
    GetCheckoutSummaryQuery.name,
    getCheckoutSummaryHandler
  );

  const checkoutController =
    new CheckoutController(
      queryBus
    );

  const checkoutRouter =
    createCheckoutRouter(
      checkoutController,
      authenticate
    );

  container.register(
    'checkoutReadRepository',
    checkoutReadRepository
  );

  container.register(
    'getCheckoutSummaryHandler',
    getCheckoutSummaryHandler
  );

  container.register(
    'checkoutController',
    checkoutController
  );

  container.register(
    'checkoutRouter',
    checkoutRouter
  );

  return {
    checkoutReadRepository,
    getCheckoutSummaryHandler,
    checkoutController,
    checkoutRouter
  };
}

module.exports =
  registerCheckoutModule;