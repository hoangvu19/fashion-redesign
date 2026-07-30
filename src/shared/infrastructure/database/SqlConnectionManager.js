const sql =
  require('mssql');

class SqlConnectionManager {
  constructor(config) {
    if (
      !config ||
      typeof config !== 'object'
    ) {
      throw new TypeError(
        'SqlConnectionManager yêu cầu database config.'
      );
    }

    this.config = {
      ...config,

      pool: {
        ...config.pool
      },

      options: {
        ...config.options
      }
    };

    this.pool =
      null;

    this.connectPromise =
      null;
  }

  async connect() {
    if (
      this.pool &&
      this.pool.connected
    ) {
      return this.pool;
    }

    if (this.connectPromise) {
      return this.connectPromise;
    }

    const pool =
      new sql.ConnectionPool({
        ...this.config,

        pool: {
          ...this.config.pool
        },

        options: {
          ...this.config.options
        }
      });

    pool.on(
      'error',
      error => {
        console.error(
          'SQL Server pool error:',
          error
        );
      }
    );

    this.connectPromise =
      pool.connect()
        .then(
          connectedPool => {
            this.pool =
              connectedPool;

            return connectedPool;
          }
        )
        .catch(
          error => {
            this.pool =
              null;

            throw error;
          }
        )
        .finally(
          () => {
            this.connectPromise =
              null;
          }
        );

    return this.connectPromise;
  }

  async getPool() {
    return this.connect();
  }

  async createRequest(
    transaction = null
  ) {
    if (transaction) {
      return new sql.Request(
        transaction
      );
    }

    const pool =
      await this.getPool();

    return pool.request();
  }

  async healthCheck() {
    const request =
      await this.createRequest();

    const result =
      await request.query(`
        SELECT
          DB_NAME() AS databaseName,
          @@SERVERNAME AS serverName,
          SYSUTCDATETIME() AS utcTime;
      `);

    return (
      result.recordset?.[0] ||
      null
    );
  }

  async close() {
    if (!this.pool) {
      return;
    }

    const pool =
      this.pool;

    this.pool =
      null;

    await pool.close();
  }
}

module.exports =
  SqlConnectionManager;
