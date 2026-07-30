const AuthenticationError =
  require(
    '../../../../../shared/domain/errors/AuthenticationError'
  );

const AuthorizationError =
  require(
    '../../../../../shared/domain/errors/AuthorizationError'
  );

const CurrentUserResponseDto =
  require(
    '../../dto/CurrentUserResponseDto'
  );

class GetCurrentUserHandler {
  constructor(
    userAuthRepository
  ) {
    if (!userAuthRepository) {
      throw new TypeError(
        'GetCurrentUserHandler yêu cầu userAuthRepository.'
      );
    }

    this.userAuthRepository =
      userAuthRepository;
  }

  async handle(query) {
    const user =
      await this.userAuthRepository
        .findById(
          query.userId
        );

    if (
      !user ||
      user.isDeleted
    ) {
      throw new AuthenticationError(
        'Tài khoản không còn tồn tại.'
      );
    }

    if (
      String(user.status)
        .toUpperCase() !==
      'ACTIVE'
    ) {
      throw new AuthorizationError(
        'Tài khoản hiện không hoạt động.'
      );
    }

    return new CurrentUserResponseDto(
      user
    );
  }
}

module.exports =
  GetCurrentUserHandler;
