const SqlCartRepository = require(
  './infrastructure/persistence/repositories/SqlCartRepository'
);

const SqlCartItemWriteRepository = require(
  './infrastructure/persistence/repositories/SqlCartItemWriteRepository'
);

const GetCurrentCartQuery = require(
  './application/queries/get-current-cart/GetCurrentCartQuery'
);

const GetCurrentCartHandler = require(
  './application/queries/get-current-cart/GetCurrentCartHandler'
);

const AddCartItemCommand = require(
  './application/commands/add-cart-item/AddCartItemCommand'
);

const AddCartItemHandler = require(
  './application/commands/add-cart-item/AddCartItemHandler'
);

const RemoveCartItemCommand = require(
  './application/commands/remove-cart-item/RemoveCartItemCommand'
);

const RemoveCartItemHandler = require(
  './application/commands/remove-cart-item/RemoveCartItemHandler'
);

const UpdateCartItemQuantityCommand = require(
  './application/commands/update-cart-item-quantity/UpdateCartItemQuantityCommand'
);

const UpdateCartItemQuantityHandler = require(
  './application/commands/update-cart-item-quantity/UpdateCartItemQuantityHandler'
);

const CartController = require(
  './presentation/http/cart.controller'
);

const createCartRouter = require(
  './presentation/http/cart.routes'
);

function registerCartModule(
  container
) {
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

  const cartRepository =
    new SqlCartRepository(
      queryExecutor,
      transactionManager
    );

  const cartItemWriteRepository =
    new SqlCartItemWriteRepository(
      queryExecutor,
      transactionManager
    );

  const getCurrentCartHandler =
    new GetCurrentCartHandler(
      cartRepository
    );

  const addCartItemHandler =
    new AddCartItemHandler(
      cartRepository
    );

  const removeCartItemHandler =
    new RemoveCartItemHandler(
      cartItemWriteRepository,
      cartRepository
    );

  const updateCartItemQuantityHandler =
    new UpdateCartItemQuantityHandler(
      cartItemWriteRepository,
      cartRepository
    );

  queryBus.register(
    GetCurrentCartQuery.name,
    getCurrentCartHandler
  );

  commandBus.register(
    AddCartItemCommand.name,
    addCartItemHandler
  );

  commandBus.register(
    RemoveCartItemCommand.name,
    removeCartItemHandler
  );

  commandBus.register(
    UpdateCartItemQuantityCommand.name,
    updateCartItemQuantityHandler
  );

  const cartController =
    new CartController(
      commandBus,
      queryBus
    );

  const cartRouter =
    createCartRouter(
      cartController,
      authenticate
    );

  container.register(
    'cartRepository',
    cartRepository
  );

  container.register(
    'cartItemWriteRepository',
    cartItemWriteRepository
  );

  container.register(
    'getCurrentCartHandler',
    getCurrentCartHandler
  );

  container.register(
    'addCartItemHandler',
    addCartItemHandler
  );

  container.register(
    'removeCartItemHandler',
    removeCartItemHandler
  );

  container.register(
    'updateCartItemQuantityHandler',
    updateCartItemQuantityHandler
  );

  container.register(
    'cartController',
    cartController
  );

  container.register(
    'cartRouter',
    cartRouter
  );

  return {
    cartRepository,
    cartItemWriteRepository,
    getCurrentCartHandler,
    addCartItemHandler,
    removeCartItemHandler,
    updateCartItemQuantityHandler,
    cartController,
    cartRouter
  };
}

module.exports =
  registerCartModule;