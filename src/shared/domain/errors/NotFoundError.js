const AppError =
  require('./AppError');

class NotFoundError extends AppError {
  constructor(
    message = 'Không tìm thấy tài nguyên.',
    code = 'RESOURCE_NOT_FOUND',
    details = null
  ) {
    super({
      message,
      code,
      statusCode:
        404,
      details
    });
  }
}

module.exports =
  NotFoundError;