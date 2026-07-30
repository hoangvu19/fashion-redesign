const express = require('express');

function bootstrapRoutes(
  app,
  container,
  appConfig
) {
  const apiRouter =
    express.Router();

  apiRouter.get(
    '/health',
    (_request, response) => {
      return response
        .status(200)
        .json({
          success: true,

          data: {
            service:
              appConfig.name,

            environment:
              appConfig.environment,

            status:
              'UP',

            timestamp:
              new Date()
                .toISOString()
          }
        });
    }
  );

  apiRouter.get(
    '/health/database',

    async (
      _request,
      response,
      next
    ) => {
      try {
        const connectionManager =
          container.resolve(
            'sqlConnectionManager'
          );

        const database =
          await connectionManager
            .healthCheck();

        return response
          .status(200)
          .json({
            success: true,

            data: {
              status:
                'UP',

              ...database
            }
          });
      }
      catch (error) {
        return next(error);
      }
    }
  );

  apiRouter.use(
    '/home',
    container.resolve(
      'homeRouter'
    )
  );

  apiRouter.use(
    '/catalog',
    container.resolve(
      'catalogRouter'
    )
  );

  apiRouter.use(
    '/products',
    container.resolve(
      'productRouter'
    )
  );

  if (
    container.has(
      'reviewRouter'
    )
  ) {
    apiRouter.use(
      '/products',
      container.resolve(
        'reviewRouter'
      )
    );
  }

  if (
    container.has(
      'authRouter'
    )
  ) {
    apiRouter.use(
      '/auth',
      container.resolve(
        'authRouter'
      )
    );
  }

  apiRouter.use(
    '/profile',
    container.resolve(
      'profileRouter'
    )
  );

  apiRouter.use(
    '/cart',
    container.resolve(
      'cartRouter'
    )
  );

  if (
    container.has(
      'addressRouter'
    )
  ) {
    apiRouter.use(
      '/addresses',
      container.resolve(
        'addressRouter'
      )
    );
  }
  apiRouter.use(
    '/checkout',
    container.resolve(
      'checkoutRouter'
    )
  );

  apiRouter.use(
    '/orders',
    container.resolve(
      'orderRouter'
    )
  );
  apiRouter.use(
    '/favorites',
    container.resolve(
      'favoriteRouter'
    )
  );
  apiRouter.use(
    '/vouchers',
    container.resolve(
      'voucherRouter'
    )
  );
  apiRouter.use(
    '/notifications',
    container.resolve(
      'notificationRouter'
    )
  );

app.use(
    appConfig.apiPrefix,
    apiRouter
  );
}

module.exports =
  bootstrapRoutes;
