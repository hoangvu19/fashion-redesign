const sql =
  require('mssql');

class TransactionManager {
  constructor(connectionManager) {
    if (!connectionManager) {
      throw new TypeError(
        'TransactionManager yêu cầu connectionManager.'
      );
    }

    if (
      typeof connectionManager.getPool !==
      'function'
    ) {
      throw new TypeError(
        'connectionManager phải hỗ trợ getPool().'
      );
    }

    this.connectionManager =
      connectionManager;
  }

  async run(
    work,
    isolationLevel =
      sql.ISOLATION_LEVEL.SERIALIZABLE
  ) {
    if (typeof work !== 'function') {
      throw new TypeError(
        'TransactionManager.run yêu cầu callback.'
      );
    }

    const pool =
      await this.connectionManager
        .getPool();

    if (!pool) {
      throw new Error(
        'Không lấy được SQL connection pool.'
      );
    }

    const transaction =
      new sql.Transaction(
        pool
      );

    let transactionStarted =
      false;

    try {
      await transaction.begin(
        isolationLevel
      );

      transactionStarted =
        true;

      const result =
        await work(
          transaction
        );

      await transaction.commit();

      transactionStarted =
        false;

      return result;
    }
    catch (error) {
      if (transactionStarted) {
        try {
          await transaction.rollback();
        }
        catch (rollbackError) {
          console.error(
            'Transaction rollback failed:',
            rollbackError
          );
        }
      }

      throw error;
    }
  }
}

module.exports =
  TransactionManager;