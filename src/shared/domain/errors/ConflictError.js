const AppError = require(
  './AppError'
);

class ConflictError extends AppError {
  constructor(
    message =
      'Dữ liệu đã tồn tại hoặc đang xung đột.',

    code =
      'CONFLICT'
  ) {
    super({
      message,
      code,
      statusCode: 409
    });
  }
}

module.exports =
  ConflictError;
