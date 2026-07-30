const AppError =
  require(
    '../../../../../shared/domain/errors/AppError'
  );

const ValidationError =
  require(
    '../../../../../shared/domain/errors/ValidationError'
  );

const ConflictError =
  require(
    '../../../../../shared/domain/errors/ConflictError'
  );

const LoginResponseDto =
  require(
    '../../dto/LoginResponseDto'
  );

class VerifyEmailHandler {
  constructor(
    userRepository,
    emailVerificationRepository,
    otpService,
    jwtService,
    transactionManager
  ) {
    this.userRepository =
      userRepository;

    this.emailVerificationRepository =
      emailVerificationRepository;

    this.otpService =
      otpService;

    this.jwtService =
      jwtService;

    this.transactionManager =
      transactionManager;
  }

  invalidOtpError() {
    return new ValidationError(
      'Mã OTP hoặc email không hợp lệ, đã hết hạn hoặc đã được sử dụng.'
    );
  }

  async handle(command) {
    const user =
      await this.userRepository
        .findByEmail(
          command.email
        );

    if (
      !user ||
      user.isDeleted
    ) {
      throw this.invalidOtpError();
    }

    if (user.emailVerifiedAt) {
      throw new ConflictError(
        'Email đã được xác thực.',
        'EMAIL_ALREADY_VERIFIED'
      );
    }

    const challenge =
      await this
        .emailVerificationRepository
        .findLatestActive(
          command.email
        );

    if (!challenge) {
      throw this.invalidOtpError();
    }

    if (
      new Date(
        challenge.expiresAt
      ).getTime() <= Date.now()
    ) {
      await this
        .emailVerificationRepository
        .markExpired(
          challenge.id
        );

      throw this.invalidOtpError();
    }

    const otpValid =
      this.otpService.verify({
        email:
          command.email,

        otp:
          command.otp,

        expectedHash:
          challenge.otpHash
      });

    if (!otpValid) {
      await this
        .emailVerificationRepository
        .recordFailure(
          challenge.id
        );

      throw this.invalidOtpError();
    }

    const verifiedUser =
      await this.transactionManager.run(
        async transaction => {
          const context = {
            transaction
          };

          const consumed =
            await this
              .emailVerificationRepository
              .consume(
                challenge.id,
                context
              );

          if (!consumed) {
            throw this.invalidOtpError();
          }

          const updatedUser =
            await this.userRepository
              .markEmailVerified(
                user.id,
                context
              );

          if (!updatedUser) {
            throw new AppError({
              message:
                'Không thể kích hoạt tài khoản.',

              code:
                'EMAIL_VERIFICATION_FAILED',

              statusCode:
                500
            });
          }

          return updatedUser;
        }
      );

    const accessToken =
      this.jwtService
        .signAccessToken({
          sub:
            String(
              verifiedUser.id
            ),

          email:
            verifiedUser.email,

          type:
            'access'
        });

    return new LoginResponseDto({
      accessToken,
      user:
        verifiedUser
    });
  }
}

module.exports =
  VerifyEmailHandler;