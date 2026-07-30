const AppError = require(
  '../errors/AppError'
);

function errorMiddleware(
  error,
  _request,
  response,
  _next
) {
  const isKnownError =
    error instanceof AppError;

  const statusCode =
    isKnownError
      ? error.statusCode
      : 500;

  if (!isKnownError) {
    console.error(error);
  }

  return response
    .status(statusCode)
    .json({
      success: false,

      error: {
        code:
          isKnownError
            ? error.code
            : 'INTERNAL_SERVER_ERROR',

        message:
          isKnownError
            ? error.message
            : 'Đã xảy ra lỗi máy chủ.',

        details:
          isKnownError
            ? error.details
            : null
      }
    });
}

module.exports =
  errorMiddleware;
