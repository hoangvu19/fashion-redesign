const AppError = require(
  './AppError'
);

class AuthorizationError
  extends AppError {
  constructor(
    message =
      'Bạn không có quyền thực hiện thao tác này.',
    details = null
  ) {
    super(
      message,
      403,
      'AUTHORIZATION_ERROR',
      details
    );
  }
}

module.exports =
  AuthorizationError;
