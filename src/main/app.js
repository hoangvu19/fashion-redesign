const express =
  require('express');

const cors =
  require('cors');

const helmet =
  require('helmet');

const compression =
  require('compression');

const morgan =
  require('morgan');

const config =
  require('../config');

const bootstrapApplication =
  require(
    '../bootstrap/bootstrapApplication'
  );

const notFoundMiddleware =
  require(
    '../shared/presentation/http/middlewares/notFound.middleware'
  );

const errorMiddleware =
  require(
    '../shared/presentation/http/middlewares/error.middleware'
  );

function isLocalHost(hostname) {
  return [
    'localhost',
    '127.0.0.1',
    '::1'
  ].includes(hostname);
}

function createCorsOptions() {
  return {
    credentials:
      config.cors.credentials,

    origin(
      origin,
      callback
    ) {
      if (!origin) {
        return callback(
          null,
          true
        );
      }

      if (
        config.cors.allowedOrigins
          .includes(origin)
      ) {
        return callback(
          null,
          true
        );
      }

      try {
        const parsed =
          new URL(origin);

        const protocol =
          parsed.protocol
            .replace(':', '');

        const protocolAllowed =
          config.cors.allowedProtocols
            .includes(protocol);

        const hostAllowed =
          config.cors.allowedHosts
            .includes(
              parsed.hostname
            );

        const localhostAllowed =
          config.cors
            .allowAnyLocalhostPort &&
          isLocalHost(
            parsed.hostname
          );

        if (
          protocolAllowed &&
          (
            hostAllowed ||
            localhostAllowed
          )
        ) {
          return callback(
            null,
            true
          );
        }
      }
      catch (_error) {
        // Origin không hợp lệ.
      }

      const error =
        new Error(
          `CORS không cho phép origin: ${origin}`
        );

      error.statusCode =
        403;

      error.code =
        'CORS_ORIGIN_NOT_ALLOWED';

      return callback(error);
    }
  };
}

async function createApp() {
  const app =
    express();

  app.disable(
    'x-powered-by'
  );

  app.use(
    helmet({
      crossOriginResourcePolicy:
        false
    })
  );

  app.use(
    cors(
      createCorsOptions()
    )
  );

  app.use(
    compression()
  );

  app.use(
    morgan(
      config.app.environment ===
        'production'
        ? 'combined'
        : 'dev'
    )
  );

  app.use(
    express.json({
      limit:
        '2mb'
    })
  );

  app.use(
    express.urlencoded({
      extended:
        true,

      limit:
        '2mb'
    })
  );

  await bootstrapApplication(
    app,
    config.app
  );

  app.use(
    notFoundMiddleware
  );

  app.use(
    errorMiddleware
  );

  return app;
}

module.exports =
  createApp;
