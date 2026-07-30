class BaseRepository {
  constructor(
    queryExecutor
  ) {
    if (!queryExecutor) {
      throw new TypeError(
        `${this.constructor.name} yêu cầu queryExecutor.`
      );
    }

    this.queryExecutor =
      queryExecutor;
  }

  executeQuery(
    queryText,
    parameters = {},
    transaction = null
  ) {
    return this.queryExecutor.execute(
      queryText,
      parameters,
      transaction
    );
  }

  getFirstRecord(
    queryText,
    parameters = {},
    transaction = null
  ) {
    return this.queryExecutor.first(
      queryText,
      parameters,
      transaction
    );
  }

  getRecords(
    queryText,
    parameters = {},
    transaction = null
  ) {
    return this.queryExecutor.many(
      queryText,
      parameters,
      transaction
    );
  }

  getScalar(
    queryText,
    parameters = {},
    fieldName = null,
    transaction = null
  ) {
    return this.queryExecutor.scalar(
      queryText,
      parameters,
      fieldName,
      transaction
    );
  }
}

module.exports =
  BaseRepository;
