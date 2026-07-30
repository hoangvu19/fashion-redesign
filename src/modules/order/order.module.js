const SqlOrderWriteRepository = require(
  './infrastructure/persistence/repositories/SqlOrderWriteRepository'
);

const CreateOrderCommand = require(
  './application/commands/create-order/CreateOrderCommand'
);

const CreateOrderHandler = require(
  './application/commands/create-order/CreateOrderHandler'
);

const OrderController = require(
  './presentation/http/order.controller'
);

const createOrderRouter = require(
  './presentation/http/order.routes'
);
const SqlOrderReadRepository = require(
  './infrastructure/persistence/repositories/SqlOrderReadRepository'
);
const ListOrdersQuery = require(
  './application/queries/list-orders/ListOrdersQuery'
);
const ListOrdersHandler = require(
  './application/queries/list-orders/ListOrdersHandler'
);
const GetOrderDetailQuery = require(
  './application/queries/get-order-detail/GetOrderDetailQuery'
);
const GetOrderDetailHandler = require(
  './application/queries/get-order-detail/GetOrderDetailHandler'
);

function registerOrderModule(
  container
) {
  if (
    !container ||
    typeof container.resolve !== 'function' ||
    typeof container.register !== 'function'
  ) {
    throw new TypeError(
      'registerOrderModule yêu cầu DI container hợp lệ.'
    );
  }

  const queryExecutor =
    container.resolve(
      'queryExecutor'
    );

  const transactionManager =
    container.resolve(
      'transactionManager'
    );

  const commandBus =
    container.resolve(
      'commandBus'
    );
  const queryBus =
    container.resolve(
      'queryBus'
    );

  const authenticate =
    container.resolve(
      'authenticate'
    );

  const orderWriteRepository =
    new SqlOrderWriteRepository(
      queryExecutor,
      transactionManager
    );
  const orderReadRepository =
    new SqlOrderReadRepository(
      queryExecutor
    );

  const createOrderHandler =
    new CreateOrderHandler(
      orderWriteRepository
    );

  commandBus.register(
    CreateOrderCommand.name,
    createOrderHandler
  );
  const listOrdersHandler =
    new ListOrdersHandler(orderReadRepository);
  const getOrderDetailHandler =
    new GetOrderDetailHandler(orderReadRepository);
  queryBus.register(
    ListOrdersQuery.name,
    listOrdersHandler
  );
  queryBus.register(
    GetOrderDetailQuery.name,
    getOrderDetailHandler
  );

  const orderController =
    new OrderController(
      commandBus,
      queryBus
    );

  const orderRouter =
    createOrderRouter(
      orderController,
      authenticate
    );

  container.register(
    'orderWriteRepository',
    orderWriteRepository
  );
  container.register(
    'orderReadRepository',
    orderReadRepository
  );

  container.register(
    'createOrderHandler',
    createOrderHandler
  );

  container.register(
    'orderController',
    orderController
  );

  container.register(
    'orderRouter',
    orderRouter
  );

  return {
    orderWriteRepository,
    createOrderHandler,
    orderController,
    orderRouter
  };
}

module.exports =
  registerOrderModule;
