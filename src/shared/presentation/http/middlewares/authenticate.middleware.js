const AuthenticationError =
  require(
    '../../../domain/errors/AuthenticationError'
  );

function createAuthenticateMiddleware(
  jwtService
) {
  if (!jwtService) {
    throw new TypeError(
      'Authenticate middleware yêu cầu jwtService.'
    );
  }

  if (
    typeof jwtService.verifyAccessToken !==
    'function'
  ) {
    throw new TypeError(
      'jwtService phải triển khai verifyAccessToken().'
    );
  }

  return function authenticate(
    request,
    _response,
    next
  ) {
    try {
      const authorizationHeader =
        request.headers
          .authorization;

      if (
        typeof authorizationHeader !==
        'string'
      ) {
        throw new AuthenticationError(
          'Thiếu access token.'
        );
      }

      const authorizationMatch =
        authorizationHeader
          .trim()
          .match(
            /^Bearer\s+([^\s]+)$/i
          );

      if (!authorizationMatch) {
        throw new AuthenticationError(
          'Access token không đúng định dạng Bearer.'
        );
      }

      const token =
        authorizationMatch[1];

      const payload =
        jwtService
          .verifyAccessToken(
            token
          );

      if (
        !payload ||
        typeof payload !== 'object' ||
        Array.isArray(payload)
      ) {
        throw new AuthenticationError(
          'Payload access token không hợp lệ.'
        );
      }

      const rawUserId =
        payload.sub;

      const isValidUserIdType =
        typeof rawUserId ===
          'string' ||
        typeof rawUserId ===
          'number';

      if (!isValidUserIdType) {
        throw new AuthenticationError(
          'Access token không chứa User ID hợp lệ.'
        );
      }

      if (
        typeof rawUserId ===
          'string' &&
        rawUserId.trim() === ''
      ) {
        throw new AuthenticationError(
          'Access token không chứa User ID hợp lệ.'
        );
      }

      const userId =
        Number(rawUserId);

      if (
        !Number.isSafeInteger(
          userId
        ) ||
        userId <= 0
      ) {
        throw new AuthenticationError(
          'Access token không chứa User ID hợp lệ.'
        );
      }

      if (
        payload.type !== undefined &&
        payload.type !== 'access'
      ) {
        throw new AuthenticationError(
          'Loại token không hợp lệ.'
        );
      }

      const email =
        typeof payload.email ===
          'string' &&
        payload.email.trim() !== ''
          ? payload.email.trim()
          : null;

      request.user = {
        id:
          userId,

        email,

        tokenPayload:
          payload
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
          'Access token đã hết hạn hoặc không hợp lệ.'
        )
      );
    }
  };
}

module.exports =
  createAuthenticateMiddleware;