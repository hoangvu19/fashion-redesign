const AppError = require(
  './AppError'
);

class ConflictError
  extends AppError {
  constructor(
    message =
      'Dữ liệu đã tồn tại.',
    details = null
  ) {
    super(
      message,
      409,
      'CONFLICT',
      details
    );
  }
}

module.exports =
  ConflictError;
