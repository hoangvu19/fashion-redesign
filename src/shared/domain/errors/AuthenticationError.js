const AppError =
  require('./AppError');

class AuthenticationError
  extends AppError {
  constructor(
    message =
      'Bạn cần đăng nhập để thực hiện thao tác này.'
  ) {
    super({
      message,
      code:
        'AUTHENTICATION_REQUIRED',
      statusCode:
        401
    });
  }
}

module.exports =
  AuthenticationError;
