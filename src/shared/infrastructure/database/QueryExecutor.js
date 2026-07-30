class QueryExecutor {
  constructor(connectionManager) {
    if (!connectionManager) {
      throw new TypeError(
        'QueryExecutor yêu cầu connectionManager.'
      );
    }

    this.connectionManager =
      connectionManager;
  }

  validateSql(sqlText) {
    if (
      typeof sqlText !== 'string' ||
      !sqlText.trim()
    ) {
      throw new TypeError(
        'Câu SQL phải là chuỗi không rỗng.'
      );
    }

    return sqlText;
  }

  applyParameters(
    request,
    parameters = {}
  ) {
    if (
      !request ||
      typeof request.input !== 'function'
    ) {
      throw new TypeError(
        'SQL Request không hợp lệ hoặc không hỗ trợ input().'
      );
    }

    if (
      !parameters ||
      typeof parameters !== 'object' ||
      Array.isArray(parameters)
    ) {
      throw new TypeError(
        'SQL parameters phải là object.'
      );
    }

    for (
      const [
        name,
        parameter
      ] of Object.entries(parameters)
    ) {
      if (
        parameter &&
        typeof parameter === 'object' &&
        Object.prototype.hasOwnProperty.call(
          parameter,
          'value'
        )
      ) {
        if (parameter.type) {
          request.input(
            name,
            parameter.type,
            parameter.value
          );
        }
        else {
          request.input(
            name,
            parameter.value
          );
        }

        continue;
      }

      request.input(
        name,
        parameter
      );
    }

    return request;
  }

  async createRequest(
    context = {}
  ) {
    const safeContext =
      context || {};

    /*
     * Dùng request đã được tạo sẵn.
     */
    if (
      safeContext.request &&
      typeof safeContext.request.query ===
        'function'
    ) {
      return safeContext.request;
    }

    /*
     * Dùng transaction theo dạng:
     *
     * {
     *   transaction
     * }
     */
    if (safeContext.transaction) {
      if (
        typeof safeContext.transaction.request !==
        'function'
      ) {
        throw new TypeError(
          'Transaction không hỗ trợ request().'
        );
      }

      return safeContext.transaction.request();
    }

    /*
     * Hỗ trợ truyền trực tiếp transaction.
     */
    if (
      typeof safeContext.request ===
        'function' &&
      typeof safeContext.query !==
        'function'
    ) {
      return safeContext.request();
    }

    /*
     * Hỗ trợ truyền trực tiếp một SQL Request.
     */
    if (
      typeof safeContext.query ===
        'function' &&
      typeof safeContext.input ===
        'function'
    ) {
      return safeContext;
    }

    const pool =
      await this.connectionManager.getPool();

    if (
      !pool ||
      typeof pool.request !== 'function'
    ) {
      throw new TypeError(
        'SQL Connection Pool không hợp lệ.'
      );
    }

    return pool.request();
  }

  async query(
    sqlText,
    parameters = {},
    context = {}
  ) {
    const validatedSql =
      this.validateSql(sqlText);

    const request =
      await this.createRequest(
        context
      );

    this.applyParameters(
      request,
      parameters
    );

    /*
     * Không được tách method:
     *
     * const executeQuery = request.query;
     * executeQuery(sqlText);
     *
     * Cách đó làm mất this của Request.
     */
    return request.query(
      validatedSql
    );
  }

  async execute(
    sqlText,
    parameters = {},
    context = {}
  ) {
    return this.query(
      sqlText,
      parameters,
      context
    );
  }

  async first(
    sqlText,
    parameters = {},
    context = {}
  ) {
    const result =
      await this.query(
        sqlText,
        parameters,
        context
      );

    if (
      !result ||
      !Array.isArray(result.recordset)
    ) {
      return null;
    }

    return result.recordset[0] ??
      null;
  }

  async many(
    sqlText,
    parameters = {},
    context = {}
  ) {
    const result =
      await this.query(
        sqlText,
        parameters,
        context
      );

    if (
      !result ||
      !Array.isArray(result.recordset)
    ) {
      return [];
    }

    return result.recordset;
  }
}

module.exports =
  QueryExecutor;