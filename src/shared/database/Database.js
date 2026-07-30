const sql =
  require('mssql');

const databaseConfig =
  require(
    '../../config/database.config'
  );

class Database {
  constructor() {
    this.pool =
      null;
  }

  async connect() {
    if (
      this.pool &&
      this.pool.connected
    ) {
      return this.pool;
    }

    if (
      this.pool &&
      this.pool.connecting
    ) {
      return this.pool;
    }

    const config = {
      ...databaseConfig,

      pool: {
        ...databaseConfig.pool
      },

      options: {
        ...databaseConfig.options
      }
    };

    const pool =
      new sql.ConnectionPool(
        config
      );

    pool.on(
      'error',
      error => {
        console.error(
          'SQL Server pool error:',
          error
        );
      }
    );

    try {
      this.pool =
        await pool.connect();

      return this.pool;
    }
    catch (error) {
      this.pool =
        null;

      try {
        await pool.close();
      }
      catch (_closeError) {
        // Không che lỗi kết nối gốc.
      }

      throw error;
    }
  }

  async getRequest(
    transaction = null
  ) {
    if (transaction) {
      return new sql.Request(
        transaction
      );
    }

    const pool =
      await this.connect();

    return pool.request();
  }

  async query(
    queryText,
    parameters = {},
    transaction = null
  ) {
    const request =
      await this.getRequest(
        transaction
      );

    for (
      const [
        name,
        value
      ] of Object.entries(
        parameters
      )
    ) {
      request.input(
        name,
        value
      );
    }

    return request.query(
      queryText
    );
  }

  async first(
    queryText,
    parameters = {},
    transaction = null
  ) {
    const result =
      await this.query(
        queryText,
        parameters,
        transaction
      );

    return (
      result.recordset?.[0] ||
      null
    );
  }

  async many(
    queryText,
    parameters = {},
    transaction = null
  ) {
    const result =
      await this.query(
        queryText,
        parameters,
        transaction
      );

    return (
      result.recordset ||
      []
    );
  }

  async transaction(work) {
    const pool =
      await this.connect();

    const transaction =
      new sql.Transaction(
        pool
      );

    await transaction.begin(
      sql.ISOLATION_LEVEL
        .SERIALIZABLE
    );

    try {
      const result =
        await work(
          transaction
        );

      await transaction.commit();

      return result;
    }
    catch (error) {
      try {
        await transaction
          .rollback();
      }
      catch (_rollbackError) {
        // Không che lỗi gốc.
      }

      throw error;
    }
  }

  async healthCheck() {
    return this.first(
      `
      SELECT
          DB_NAME()
              AS databaseName,

          @@SERVERNAME
              AS serverName,

          SYSUTCDATETIME()
              AS utcTime;
      `
    );
  }

  async close() {
    if (this.pool) {
      await this.pool.close();

      this.pool =
        null;
    }
  }
}

module.exports =
  new Database();
