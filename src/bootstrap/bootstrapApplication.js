const {
  registerOrderModule
} = require('../modules/order');

const {
  createContainer
} = require('../main/container');

const config = require('../config');

const bootstrapDatabase = require(
  './bootstrapDatabase'
);

const bootstrapRoutes = require(
  './bootstrapRoutes'
);

const {
  registerCheckoutModule
} = require('../modules/checkout');

const bootstrapEmail = require(
  './bootstrapEmail'
);

const QueryBus = require(
  '../shared/application/queries/QueryBus'
);

const CommandBus = require(
  '../shared/application/commands/CommandBus'
);

const JwtService = require(
  '../shared/security/JwtService'
);

const createAuthenticateMiddleware = require(
  '../shared/presentation/http/middlewares/authenticate.middleware'
);

const {
  registerHomeModule
} = require('../modules/home');

const {
  registerCatalogModule
} = require('../modules/catalog');

const {
  registerReviewModule
} = require('../modules/review');

const {
  registerIdentityModule
} = require(
  '../modules/identity'
);

const {
  registerProfileModule
} = require(
  '../modules/profile'
);

const {
  registerCartModule
} = require(
  '../modules/cart'
);

const {
  registerAddressModule
} = require(
  '../modules/address'
);
const {
  registerFavoriteModule
} = require('../modules/favorite');
const {
  registerVoucherModule
} = require('../modules/voucher');
const {
  registerNotificationModule
} = require('../modules/notification');
async function bootstrapApplication(
  app,
  appConfig
) {
  const container =
    createContainer();

  const queryBus =
    new QueryBus();

  const commandBus =
    new CommandBus();

  const jwtService =
    new JwtService(
      config.jwt
    );

  const authenticate =
    createAuthenticateMiddleware(
      jwtService
    );

  container.register(
    'queryBus',
    queryBus
  );

  container.register(
    'commandBus',
    commandBus
  );

  container.register(
    'jwtService',
    jwtService
  );

  container.register(
    'authenticate',
    authenticate
  );

  container.register(
    'securityConfig',
    config.security
  );

  await bootstrapDatabase(
    container
  );

  registerCheckoutModule(
  container
);

  registerOrderModule(
    container
  );



await bootstrapEmail(
    container
  );

  registerIdentityModule(
    container
  );

  registerProfileModule(
    container
  );

  registerCartModule(
    container
  );

  registerHomeModule(
    container
  );

  registerCatalogModule(
    container
  );

  registerReviewModule(
    container
  );

  registerAddressModule(
    container
  );
  registerFavoriteModule(
    container
  );
  registerVoucherModule(
    container
  );
  registerNotificationModule(
    container
  );
  bootstrapRoutes(
    app,
    container,
    appConfig
  );

  app.locals.container =
    container;

  return container;
}

module.exports =
  bootstrapApplication;
