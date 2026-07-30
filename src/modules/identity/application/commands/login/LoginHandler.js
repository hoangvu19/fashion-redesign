const bcrypt =
  require('bcrypt');

const AuthenticationError =
  require(
    '../../../../../shared/domain/errors/AuthenticationError'
  );

const AppError =
  require(
    '../../../../../shared/domain/errors/AppError'
  );

const LoginResponseDto =
  require(
    '../../dto/LoginResponseDto'
  );

class LoginHandler {
  constructor(
    userAuthRepository,
    jwtService
  ) {
    this.userAuthRepository =
      userAuthRepository;

    this.jwtService =
      jwtService;
  }

  async handle(command) {
    const user =
      await this.userAuthRepository
        .findByEmail(
          command.email
        );

    if (
      !user ||
      user.isDeleted
    ) {
      throw new AuthenticationError(
        'Email hoặc mật khẩu không chính xác.'
      );
    }

    const passwordMatches =
      await bcrypt.compare(
        command.password,
        user.passwordHash
      );

    if (!passwordMatches) {
      throw new AuthenticationError(
        'Email hoặc mật khẩu không chính xác.'
      );
    }

    if (!user.emailVerifiedAt) {
      throw new AppError({
        message:
          'Email chưa được xác thực.',

        code:
          'EMAIL_NOT_VERIFIED',

        statusCode:
          403,

        details: {
          email:
            user.email,

          requiresEmailVerification:
            true
        }
      });
    }

    if (
      String(user.status)
        .toUpperCase() !==
      'ACTIVE'
    ) {
      throw new AppError({
        message:
          'Tài khoản hiện không hoạt động.',

        code:
          'ACCOUNT_NOT_ACTIVE',

        statusCode:
          403
      });
    }

    const accessToken =
      this.jwtService
        .signAccessToken({
          sub:
            String(user.id),

          email:
            user.email,

          type:
            'access'
        });

    return new LoginResponseDto({
      accessToken,
      user
    });
  }
}

module.exports =
  LoginHandler;