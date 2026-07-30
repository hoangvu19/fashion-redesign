const AppError = require(
  './AppError'
);

class NotFoundError
  extends AppError {
  constructor(
    message =
      'Không tìm thấy dữ liệu.',
    details = null
  ) {
    super(
      message,
      404,
      'NOT_FOUND',
      details
    );
  }
}

module.exports =
  NotFoundError;
