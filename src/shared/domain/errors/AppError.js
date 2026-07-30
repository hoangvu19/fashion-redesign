class AppError extends Error {
  constructor({
    message,
    statusCode = 500,
    code = 'APPLICATION_ERROR',
    details = null,
    cause = null
  }) {
    super(
      message,
      cause
        ? { cause }
        : undefined
    );

    this.name =
      this.constructor.name;

    this.statusCode =
      statusCode;

    this.code =
      code;

    this.details =
      details;

    Error.captureStackTrace?.(
      this,
      this.constructor
    );
  }
}

module.exports =
  AppError;
