const ConflictError =
  require(
    '../../../../../shared/domain/errors/ConflictError'
  );

class RegisterHandler {
  constructor(
    userRepository,
    passwordHasher,
    emailVerificationRepository,
    otpService,
    emailService,
    securityConfig,
    transactionManager
  ) {
    this.userRepository =
      userRepository;

    this.passwordHasher =
      passwordHasher;

    this.emailVerificationRepository =
      emailVerificationRepository;

    this.otpService =
      otpService;

    this.emailService =
      emailService;

    this.securityConfig =
      securityConfig;

    this.transactionManager =
      transactionManager;

    if (
      !userRepository ||
      !passwordHasher ||
      !emailVerificationRepository ||
      !otpService ||
      !emailService ||
      !securityConfig ||
      !transactionManager
    ) {
      throw new TypeError(
        'RegisterHandler thiếu dependency.'
      );
    }
  }

  async handle(command) {
    const existingEmail =
      await this.userRepository
        .findByEmail(
          command.email
        );

    if (existingEmail) {
      throw new ConflictError(
        'Email đã được sử dụng.',
        'EMAIL_ALREADY_EXISTS'
      );
    }

    const existingPhone =
      await this.userRepository
        .findByPhone(
          command.phoneNumber
        );

    if (existingPhone) {
      throw new ConflictError(
        'Số điện thoại đã được sử dụng.',
        'PHONE_ALREADY_EXISTS'
      );
    }

    const passwordHash =
      await this.passwordHasher.hash(
        command.password
      );

    const otp =
      this.otpService.generate();

    const otpHash =
      this.otpService.hash({
        email:
          command.email,

        otp
      });

    const verificationConfig =
      this.securityConfig
        .emailVerification;

    const expiresAt =
      new Date(
        Date.now() +
        verificationConfig
          .expiresMinutes *
        60 *
        1000
      );

    let createdUser;

    try {
      createdUser =
        await this.transactionManager.run(
          async transaction => {
            const context = {
              transaction
            };

            const user =
              await this.userRepository
                .create(
                  {
                    email:
                      command.email,

                    passwordHash,

                    fullName:
                      command.fullName,

                    phoneNumber:
                      command.phoneNumber,

                    status:
                      'ACTIVE'
                  },
                  context
                );

            const challenge =
              await this
                .emailVerificationRepository
                .createChallenge(
                  {
                    userId:
                      user.id,

                    email:
                      user.email,

                    otpHash,

                    maxAttempts:
                      verificationConfig
                        .maxAttempts,

                    expiresAt
                  },
                  context
                );

            await this.emailService
              .sendVerificationOtp({
                to:
                  user.email,

                fullName:
                  user.fullName,

                otp,

                expiresInMinutes:
                  verificationConfig
                    .expiresMinutes
              });

            if (!challenge) {
              throw new Error(
                'Không tạo được thử thách xác thực email.'
              );
            }

            return user;
          }
        );
    }
    catch (error) {
      const errorNumber =
        error?.number ??
        error?.originalError
          ?.info?.number;

      if (
        errorNumber === 2601 ||
        errorNumber === 2627
      ) {
        throw new ConflictError(
          'Email hoặc số điện thoại đã được sử dụng.',
          'USER_ALREADY_EXISTS'
        );
      }

      throw error;
    }

    return {
      email:
        createdUser.email,

      requiresEmailVerification:
        true,

      otpExpiresInSeconds:
        verificationConfig
          .expiresMinutes *
        60,

      resendAvailableInSeconds:
        verificationConfig
          .resendSeconds,

      message:
        'Mã OTP đã được gửi đến email của bạn.'
    };
  }
}

module.exports =
  RegisterHandler;