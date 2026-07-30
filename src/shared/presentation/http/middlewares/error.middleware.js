const AppError =
  require(
    '../../../domain/errors/AppError'
  );

function errorMiddleware(
  error,
  _request,
  response,
  _next
) {
  const knownError =
    error instanceof AppError;

  const statusCode =
    knownError
      ? error.statusCode
      : 500;

  if (!knownError) {
    console.error(error);
  }

  return response
    .status(statusCode)
    .json({
      success: false,

      error: {
        code:
          knownError
            ? error.code
            : 'INTERNAL_SERVER_ERROR',

        message:
          knownError
            ? error.message
            : 'Đã xảy ra lỗi máy chủ.',

        details:
          knownError
            ? error.details
            : null
      }
    });
}

module.exports =
  errorMiddleware;
