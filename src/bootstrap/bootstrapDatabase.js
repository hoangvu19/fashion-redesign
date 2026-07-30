const databaseConfig =
  require(
    '../config/database.config'
  );

const {
  SqlConnectionManager,
  QueryExecutor,
  TransactionManager
} = require(
  '../shared/infrastructure/database'
);

async function bootstrapDatabase(
  container
) {
  if (!container) {
    throw new TypeError(
      'bootstrapDatabase yêu cầu container.'
    );
  }

  const connectionManager =
    new SqlConnectionManager(
      databaseConfig
    );

  const queryExecutor =
    new QueryExecutor(
      connectionManager
    );

  const transactionManager =
    new TransactionManager(
      connectionManager
    );

  await connectionManager.connect();

  container.register(
    'sqlConnectionManager',
    connectionManager
  );

  container.register(
    'queryExecutor',
    queryExecutor
  );

  container.register(
    'transactionManager',
    transactionManager
  );

  return {
    connectionManager,
    queryExecutor,
    transactionManager
  };
}

module.exports =
  bootstrapDatabase;
