const SqlUserAuthRepository =
  require(
    './infrastructure/persistence/repositories/SqlUserAuthRepository'
  );

const SqlUserRepository =
  require(
    './infrastructure/persistence/repositories/SqlUserRepository'
  );

const SqlPasswordResetRepository =
  require(
    './infrastructure/persistence/repositories/SqlPasswordResetRepository'
  );

const SqlEmailVerificationRepository =
  require(
    './infrastructure/persistence/repositories/SqlEmailVerificationRepository'
  );

const PasswordHasher =
  require(
    '../../shared/security/PasswordHasher'
  );

const OtpService =
  require(
    '../../shared/security/OtpService'
  );

const LoginCommand =
  require(
    './application/commands/login/LoginCommand'
  );

const LoginHandler =
  require(
    './application/commands/login/LoginHandler'
  );

const RegisterCommand =
  require(
    './application/commands/register/RegisterCommand'
  );

const RegisterHandler =
  require(
    './application/commands/register/RegisterHandler'
  );

const VerifyEmailCommand =
  require(
    './application/commands/verify-email/VerifyEmailCommand'
  );

const VerifyEmailHandler =
  require(
    './application/commands/verify-email/VerifyEmailHandler'
  );

const RequestPasswordResetCommand =
  require(
    './application/commands/request-password-reset/RequestPasswordResetCommand'
  );

const RequestPasswordResetHandler =
  require(
    './application/commands/request-password-reset/RequestPasswordResetHandler'
  );

const ResetPasswordCommand =
  require(
    './application/commands/reset-password/ResetPasswordCommand'
  );

const ResetPasswordHandler =
  require(
    './application/commands/reset-password/ResetPasswordHandler'
  );

const GetCurrentUserQuery =
  require(
    './application/queries/get-current-user/GetCurrentUserQuery'
  );

const GetCurrentUserHandler =
  require(
    './application/queries/get-current-user/GetCurrentUserHandler'
  );

const AuthController =
  require(
    './presentation/http/auth.controller'
  );

const createAuthRouter =
  require(
    './presentation/http/auth.routes'
  );

function registerIdentityModule(
  container
) {
  const queryExecutor =
    container.resolve(
      'queryExecutor'
    );

  const transactionManager =
    container.resolve(
      'transactionManager'
    );

  const commandBus =
    container.resolve(
      'commandBus'
    );

  const queryBus =
    container.resolve(
      'queryBus'
    );

  const jwtService =
    container.resolve(
      'jwtService'
    );

  const authenticate =
    container.resolve(
      'authenticate'
    );

  const emailService =
    container.resolve(
      'emailService'
    );

  const securityConfig =
    container.resolve(
      'securityConfig'
    );

  const userAuthRepository =
    new SqlUserAuthRepository(
      queryExecutor
    );

  const userRepository =
    new SqlUserRepository(
      queryExecutor
    );

  const passwordResetRepository =
    new SqlPasswordResetRepository(
      queryExecutor
    );

  const emailVerificationRepository =
    new SqlEmailVerificationRepository(
      queryExecutor
    );

  const passwordHasher =
    new PasswordHasher(
      securityConfig
        .passwordHashRounds
    );

  const emailVerificationOtpService =
    new OtpService({
      otpLength:
        securityConfig
          .emailVerification
          .otpLength,

      pepper:
        securityConfig
          .emailVerification
          .pepper
    });

  const passwordResetOtpService =
    new OtpService({
      otpLength:
        securityConfig
          .passwordReset
          .otpLength,

      pepper:
        securityConfig
          .passwordReset
          .pepper
    });

  const loginHandler =
    new LoginHandler(
      userAuthRepository,
      jwtService
    );

  const registerHandler =
    new RegisterHandler(
      userRepository,
      passwordHasher,
      emailVerificationRepository,
      emailVerificationOtpService,
      emailService,
      securityConfig,
      transactionManager
    );

  const verifyEmailHandler =
    new VerifyEmailHandler(
      userRepository,
      emailVerificationRepository,
      emailVerificationOtpService,
      jwtService,
      transactionManager
    );

  const requestPasswordResetHandler =
    new RequestPasswordResetHandler(
      userRepository,
      passwordResetRepository,
      passwordResetOtpService,
      emailService,
      securityConfig
    );

  const resetPasswordHandler =
    new ResetPasswordHandler(
      userRepository,
      passwordResetRepository,
      passwordHasher,
      passwordResetOtpService,
      transactionManager
    );

  const getCurrentUserHandler =
    new GetCurrentUserHandler(
      userAuthRepository
    );

  commandBus.register(
    LoginCommand.name,
    loginHandler
  );

  commandBus.register(
    RegisterCommand.name,
    registerHandler
  );

  commandBus.register(
    VerifyEmailCommand.name,
    verifyEmailHandler
  );

  commandBus.register(
    RequestPasswordResetCommand.name,
    requestPasswordResetHandler
  );

  commandBus.register(
    ResetPasswordCommand.name,
    resetPasswordHandler
  );

  queryBus.register(
    GetCurrentUserQuery.name,
    getCurrentUserHandler
  );

  const authController =
    new AuthController(
      commandBus,
      queryBus
    );

  const authRouter =
    createAuthRouter(
      authController,
      authenticate
    );

  container.register(
    'userAuthRepository',
    userAuthRepository
  );

  container.register(
    'userRepository',
    userRepository
  );

  container.register(
    'emailVerificationRepository',
    emailVerificationRepository
  );

  container.register(
    'passwordResetRepository',
    passwordResetRepository
  );

  container.register(
    'registerHandler',
    registerHandler
  );

  container.register(
    'verifyEmailHandler',
    verifyEmailHandler
  );

  container.register(
    'authController',
    authController
  );

  container.register(
    'authRouter',
    authRouter
  );

  return {
    userAuthRepository,
    userRepository,
    emailVerificationRepository,
    passwordResetRepository,
    registerHandler,
    verifyEmailHandler,
    authController,
    authRouter
  };
}

module.exports =
  registerIdentityModule;