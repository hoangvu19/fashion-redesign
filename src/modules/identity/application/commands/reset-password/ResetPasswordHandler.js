const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

class ResetPasswordHandler {
  constructor(
    userRepository,
    passwordResetRepository,
    passwordHasher,
    otpService,
    transactionManager
  ) {
    if (!userRepository) {
      throw new TypeError(
        'ResetPasswordHandler yêu cầu userRepository.'
      );
    }

    if (!passwordResetRepository) {
      throw new TypeError(
        'ResetPasswordHandler yêu cầu passwordResetRepository.'
      );
    }

    if (!passwordHasher) {
      throw new TypeError(
        'ResetPasswordHandler yêu cầu passwordHasher.'
      );
    }

    if (!otpService) {
      throw new TypeError(
        'ResetPasswordHandler yêu cầu otpService.'
      );
    }

    if (!transactionManager) {
      throw new TypeError(
        'ResetPasswordHandler yêu cầu transactionManager.'
      );
    }

    this.userRepository =
      userRepository;

    this.passwordResetRepository =
      passwordResetRepository;

    this.passwordHasher =
      passwordHasher;

    this.otpService =
      otpService;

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
      user.isDeleted ||
      String(user.status)
        .toUpperCase() !==
        'ACTIVE'
    ) {
      throw this.invalidOtpError();
    }

    const challenge =
      await this.passwordResetRepository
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
      await this.passwordResetRepository
        .markExpired(
          challenge.id
        );

      throw this.invalidOtpError();
    }

    const otpMatches =
      this.otpService.verify({
        email:
          command.email,

        otp:
          command.otp,

        expectedHash:
          challenge.otpHash
      });

    if (!otpMatches) {
      const updatedChallenge =
        await this.passwordResetRepository
          .recordFailure(
            challenge.id
          );

      if (
        updatedChallenge &&
        String(
          updatedChallenge.status
        ).toUpperCase() ===
        'LOCKED'
      ) {
        throw new ValidationError(
          'Bạn đã nhập sai OTP quá số lần cho phép. Hãy yêu cầu mã mới.'
        );
      }

      throw this.invalidOtpError();
    }

    const passwordHash =
      await this.passwordHasher
        .hash(
          command.newPassword
        );

    await this.transactionManager
      .run(
        async (transaction) => {
          const context = {
            transaction
          };

          const consumed =
            await this.passwordResetRepository
              .consume(
                challenge.id,
                context
              );

          if (!consumed) {
            throw this.invalidOtpError();
          }

          await this.userRepository
            .updatePassword(
              user.id,
              passwordHash,
              context
            );

          await this.passwordResetRepository
            .revokeOtherActive(
              user.id,
              challenge.id,
              context
            );
        }
      );

    return {
      message:
        'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.'
    };
  }
}

module.exports =
  ResetPasswordHandler;