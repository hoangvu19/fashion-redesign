class RequestPasswordResetHandler {
  constructor(
    userRepository,
    passwordResetRepository,
    otpService,
    emailService,
    securityConfig
  ) {
    if (!userRepository) {
      throw new TypeError(
        'RequestPasswordResetHandler yêu cầu userRepository.'
      );
    }

    if (!passwordResetRepository) {
      throw new TypeError(
        'RequestPasswordResetHandler yêu cầu passwordResetRepository.'
      );
    }

    if (!otpService) {
      throw new TypeError(
        'RequestPasswordResetHandler yêu cầu otpService.'
      );
    }

    if (!emailService) {
      throw new TypeError(
        'RequestPasswordResetHandler yêu cầu emailService.'
      );
    }

    this.userRepository =
      userRepository;

    this.passwordResetRepository =
      passwordResetRepository;

    this.otpService =
      otpService;

    this.emailService =
      emailService;

    this.expiresMinutes =
      Number(
        securityConfig
          ?.passwordReset
          ?.expiresMinutes || 10
      );

    this.maxAttempts =
      Number(
        securityConfig
          ?.passwordReset
          ?.maxAttempts || 5
      );
  }

  getGenericResult() {
    return {
      message:
        'Nếu email tồn tại trong hệ thống, mã OTP đặt lại mật khẩu sẽ được gửi trong vài phút.',

      expiresInMinutes:
        this.expiresMinutes
    };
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
      return this.getGenericResult();
    }

    const otp =
      this.otpService.generate();

    const otpHash =
      this.otpService.hash({
        email:
          command.email,

        otp
      });

    const expiresAt =
      new Date(
        Date.now() +
        this.expiresMinutes *
        60 *
        1000
      );

    const challenge =
      await this.passwordResetRepository
        .createChallenge({
          userId:
            user.id,

          email:
            command.email,

          otpHash,

          maxAttempts:
            this.maxAttempts,

          expiresAt
        });

    try {
      await this.emailService
        .sendPasswordResetOtp({
          to:
            user.email,

          fullName:
            user.fullName,

          otp,

          expiresInMinutes:
            this.expiresMinutes
        });
    }
    catch (error) {
      await this.passwordResetRepository
        .markRevoked(
          challenge.id
        )
        .catch(() => {});

      throw error;
    }

    return this.getGenericResult();
  }
}

module.exports =
  RequestPasswordResetHandler;