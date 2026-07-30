const config =
  require('../config');

const createApp =
  require('./app');

async function start() {
  const app =
    await createApp();

  const server =
    app.listen(
      config.app.port,
      config.app.host,
      () => {
        console.log(
          `${config.app.name} API running at ` +
          `http://${config.app.host}:${config.app.port}` +
          `${config.app.apiPrefix}`
        );
      }
    );

  async function shutdown(
    signal
  ) {
    console.log(
      `Received ${signal}. Shutting down...`
    );

    const container =
      app.locals.container;

    if (
      container?.has(
        'sqlConnectionManager'
      )
    ) {
      const connectionManager =
        container.resolve(
          'sqlConnectionManager'
        );

      await connectionManager.close();
    }

    server.close(
      () => {
        process.exit(0);
      }
    );
  }

  process.on(
    'SIGINT',
    () => {
      shutdown('SIGINT')
        .catch(console.error);
    }
  );

  process.on(
    'SIGTERM',
    () => {
      shutdown('SIGTERM')
        .catch(console.error);
    }
  );
}

start()
  .catch(
    error => {
      console.error(
        'Không thể khởi động backend:',
        error
      );

      process.exit(1);
    }
  );
