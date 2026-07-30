const SqlAddressRepository = require(
  './infrastructure/persistence/repositories/SqlAddressRepository'
);

const GetUserAddressesQuery = require(
  './application/queries/get-user-addresses/GetUserAddressesQuery'
);

const GetUserAddressesHandler = require(
  './application/queries/get-user-addresses/GetUserAddressesHandler'
);

const GetAddressByIdQuery = require(
  './application/queries/get-address-by-id/GetAddressByIdQuery'
);

const GetAddressByIdHandler = require(
  './application/queries/get-address-by-id/GetAddressByIdHandler'
);

const CreateAddressCommand = require(
  './application/commands/create-address/CreateAddressCommand'
);

const CreateAddressHandler = require(
  './application/commands/create-address/CreateAddressHandler'
);

const UpdateAddressCommand = require(
  './application/commands/update-address/UpdateAddressCommand'
);

const UpdateAddressHandler = require(
  './application/commands/update-address/UpdateAddressHandler'
);

const SetDefaultAddressCommand = require(
  './application/commands/set-default-address/SetDefaultAddressCommand'
);

const SetDefaultAddressHandler = require(
  './application/commands/set-default-address/SetDefaultAddressHandler'
);

const DeleteAddressCommand = require(
  './application/commands/delete-address/DeleteAddressCommand'
);

const DeleteAddressHandler = require(
  './application/commands/delete-address/DeleteAddressHandler'
);

const AddressController = require(
  './presentation/http/address.controller'
);

const createAddressRouter = require(
  './presentation/http/address.routes'
);

function registerAddressModule(
  container
) {
  if (!container) {
    throw new TypeError(
      'registerAddressModule yêu cầu container.'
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

  const addressRepository =
    new SqlAddressRepository(
      queryExecutor,
      transactionManager
    );

  const getUserAddressesHandler =
    new GetUserAddressesHandler(
      addressRepository
    );

  const getAddressByIdHandler =
    new GetAddressByIdHandler(
      addressRepository
    );

  const createAddressHandler =
    new CreateAddressHandler(
      addressRepository
    );

  const updateAddressHandler =
    new UpdateAddressHandler(
      addressRepository
    );

  const setDefaultAddressHandler =
    new SetDefaultAddressHandler(
      addressRepository
    );

  const deleteAddressHandler =
    new DeleteAddressHandler(
      addressRepository
    );

  queryBus.register(
    GetUserAddressesQuery.name,
    getUserAddressesHandler
  );

  queryBus.register(
    GetAddressByIdQuery.name,
    getAddressByIdHandler
  );

  commandBus.register(
    CreateAddressCommand.name,
    createAddressHandler
  );

  commandBus.register(
    UpdateAddressCommand.name,
    updateAddressHandler
  );

  commandBus.register(
    SetDefaultAddressCommand.name,
    setDefaultAddressHandler
  );

  commandBus.register(
    DeleteAddressCommand.name,
    deleteAddressHandler
  );

  const addressController =
    new AddressController(
      commandBus,
      queryBus
    );

  const addressRouter =
    createAddressRouter(
      addressController,
      authenticate
    );

  container.register(
    'addressRepository',
    addressRepository
  );

  container.register(
    'getUserAddressesHandler',
    getUserAddressesHandler
  );

  container.register(
    'getAddressByIdHandler',
    getAddressByIdHandler
  );

  container.register(
    'createAddressHandler',
    createAddressHandler
  );

  container.register(
    'updateAddressHandler',
    updateAddressHandler
  );

  container.register(
    'setDefaultAddressHandler',
    setDefaultAddressHandler
  );

  container.register(
    'deleteAddressHandler',
    deleteAddressHandler
  );

  container.register(
    'addressController',
    addressController
  );

  container.register(
    'addressRouter',
    addressRouter
  );

  return {
    addressRepository,
    getUserAddressesHandler,
    getAddressByIdHandler,
    createAddressHandler,
    updateAddressHandler,
    setDefaultAddressHandler,
    deleteAddressHandler,
    addressController,
    addressRouter
  };
}

module.exports =
  registerAddressModule;