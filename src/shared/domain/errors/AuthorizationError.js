const AppError =
  require('./AppError');

class AuthorizationError
  extends AppError {
  constructor(
    message =
      'Bạn không có quyền thực hiện thao tác này.'
  ) {
    super({
      message,
      code:
        'ACCESS_DENIED',
      statusCode:
        403
    });
  }
}

module.exports =
  AuthorizationError;
