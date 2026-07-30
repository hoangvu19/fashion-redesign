const jwtService = require(
  './JwtService'
);

const AuthenticationError = require(
  '../errors/AuthenticationError'
);

function authenticate(
  request,
  _response,
  next
) {
  try {
    const authorization =
      String(
        request.headers
          .authorization ||
        ''
      );

    const [
      scheme,
      token
    ] =
      authorization.split(' ');

    if (
      scheme !== 'Bearer' ||
      !token
    ) {
      throw new AuthenticationError(
        'Thiếu access token.'
      );
    }

    const payload =
      jwtService.verify(
        token
      );

    const id =
      Number(
        payload.sub
      );

    if (
      !Number.isSafeInteger(id) ||
      id <= 0
    ) {
      throw new AuthenticationError(
        'Access token không chứa user ID hợp lệ.'
      );
    }

    request.user = {
      ...payload,
      id
    };

    return next();
  }
  catch (error) {
    if (
      error instanceof
      AuthenticationError
    ) {
      return next(error);
    }

    return next(
      new AuthenticationError(
        'Access token hết hạn hoặc không hợp lệ.'
      )
    );
  }
}

module.exports =
  authenticate;
