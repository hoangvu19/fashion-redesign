class QueryBus {
  constructor() {
    this.handlers =
      new Map();
  }

  register(
    queryName,
    handler
  ) {
    if (
      !queryName ||
      typeof queryName !== 'string'
    ) {
      throw new TypeError(
        'QueryBus.register yêu cầu queryName.'
      );
    }

    if (
      !handler ||
      typeof handler.handle !== 'function'
    ) {
      throw new TypeError(
        'Query handler phải có hàm handle().'
      );
    }

    if (
      this.handlers.has(queryName)
    ) {
      throw new Error(
        `Query handler đã được đăng ký: ${queryName}`
      );
    }

    this.handlers.set(
      queryName,
      handler
    );

    return this;
  }

  async execute(query) {
    if (!query) {
      throw new TypeError(
        'QueryBus.execute yêu cầu query.'
      );
    }

    const queryName =
      query.constructor.name;

    const handler =
      this.handlers.get(
        queryName
      );

    if (!handler) {
      throw new Error(
        `Không tìm thấy handler cho query: ${queryName}`
      );
    }

    return handler.handle(
      query
    );
  }

  has(queryName) {
    return this.handlers.has(
      queryName
    );
  }
}

module.exports =
  QueryBus;
