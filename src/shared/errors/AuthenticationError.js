const AppError = require(
  './AppError'
);

class AuthenticationError
  extends AppError {
  constructor(
    message =
      'Bạn chưa đăng nhập.',
    details = null
  ) {
    super(
      message,
      401,
      'AUTHENTICATION_ERROR',
      details
    );
  }
}

module.exports =
  AuthenticationError;
