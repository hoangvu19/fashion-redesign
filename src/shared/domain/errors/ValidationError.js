const AppError =
  require('./AppError');

class ValidationError
  extends AppError {
  constructor(
    message =
      'Dữ liệu không hợp lệ.',
    details = null
  ) {
    super({
      message,
      code:
        'VALIDATION_ERROR',
      statusCode:
        400,
      details
    });
  }
}

module.exports =
  ValidationError;
