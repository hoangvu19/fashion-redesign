const SqlProfileRepository = require(
  './infrastructure/persistence/repositories/SqlProfileRepository'
);

const GetProfileOverviewQuery = require(
  './application/queries/get-profile-overview/GetProfileOverviewQuery'
);

const GetProfileOverviewHandler = require(
  './application/queries/get-profile-overview/GetProfileOverviewHandler'
);

const UpdateProfileCommand = require(
  './application/commands/update-profile/UpdateProfileCommand'
);

const UpdateProfileHandler = require(
  './application/commands/update-profile/UpdateProfileHandler'
);

const ProfileController = require(
  './presentation/http/profile.controller'
);

const createProfileRouter = require(
  './presentation/http/profile.routes'
);

function registerProfileModule(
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

  const profileRepository =
    new SqlProfileRepository(
      queryExecutor,
      transactionManager
    );

  const getProfileOverviewHandler =
    new GetProfileOverviewHandler(
      profileRepository
    );

  const updateProfileHandler =
    new UpdateProfileHandler(
      profileRepository
    );

  queryBus.register(
    GetProfileOverviewQuery.name,
    getProfileOverviewHandler
  );

  commandBus.register(
    UpdateProfileCommand.name,
    updateProfileHandler
  );

  const profileController =
    new ProfileController(
      commandBus,
      queryBus
    );

  const profileRouter =
    createProfileRouter(
      profileController,
      authenticate
    );

  container.register(
    'profileRepository',
    profileRepository
  );

  container.register(
    'getProfileOverviewHandler',
    getProfileOverviewHandler
  );

  container.register(
    'updateProfileHandler',
    updateProfileHandler
  );

  container.register(
    'profileController',
    profileController
  );

  container.register(
    'profileRouter',
    profileRouter
  );

  return {
    profileRepository,
    getProfileOverviewHandler,
    updateProfileHandler,
    profileController,
    profileRouter
  };
}

module.exports =
  registerProfileModule;