const LoginCommand =
  require(
    '../../application/commands/login/LoginCommand'
  );

const RegisterCommand =
  require(
    '../../application/commands/register/RegisterCommand'
  );

const VerifyEmailCommand =
  require(
    '../../application/commands/verify-email/VerifyEmailCommand'
  );

const RequestPasswordResetCommand =
  require(
    '../../application/commands/request-password-reset/RequestPasswordResetCommand'
  );

const ResetPasswordCommand =
  require(
    '../../application/commands/reset-password/ResetPasswordCommand'
  );

const GetCurrentUserQuery =
  require(
    '../../application/queries/get-current-user/GetCurrentUserQuery'
  );

class AuthController {
  constructor(
    commandBus,
    queryBus
  ) {
    this.commandBus =
      commandBus;

    this.queryBus =
      queryBus;

    this.register =
      this.register.bind(this);

    this.verifyEmail =
      this.verifyEmail.bind(this);

    this.login =
      this.login.bind(this);

    this.requestPasswordReset =
      this.requestPasswordReset.bind(
        this
      );

    this.resetPassword =
      this.resetPassword.bind(
        this
      );

    this.getCurrentUser =
      this.getCurrentUser.bind(
        this
      );
  }

  async register(
    request,
    response,
    next
  ) {
    try {
      const result =
        await this.commandBus.execute(
          new RegisterCommand(
            request.body
          )
        );

      return response
        .status(201)
        .json({
          success: true,
          data: result
        });
    }
    catch (error) {
      return next(error);
    }
  }

  async verifyEmail(
    request,
    response,
    next
  ) {
    try {
      const result =
        await this.commandBus.execute(
          new VerifyEmailCommand(
            request.body
          )
        );

      return response
        .status(200)
        .json({
          success: true,
          data: result
        });
    }
    catch (error) {
      return next(error);
    }
  }

  async login(
    request,
    response,
    next
  ) {
    try {
      const result =
        await this.commandBus.execute(
          new LoginCommand(
            request.body
          )
        );

      return response
        .status(200)
        .json({
          success: true,
          data: result
        });
    }
    catch (error) {
      return next(error);
    }
  }

  async requestPasswordReset(
    request,
    response,
    next
  ) {
    try {
      const result =
        await this.commandBus.execute(
          new RequestPasswordResetCommand(
            request.body
          )
        );

      return response
        .status(200)
        .json({
          success: true,
          data: result
        });
    }
    catch (error) {
      return next(error);
    }
  }

  async resetPassword(
    request,
    response,
    next
  ) {
    try {
      const result =
        await this.commandBus.execute(
          new ResetPasswordCommand(
            request.body
          )
        );

      return response
        .status(200)
        .json({
          success: true,
          data: result
        });
    }
    catch (error) {
      return next(error);
    }
  }

  async getCurrentUser(
    request,
    response,
    next
  ) {
    try {
      const result =
        await this.queryBus.execute(
          new GetCurrentUserQuery({
            userId:
              request.user.id
          })
        );

      return response
        .status(200)
        .json({
          success: true,
          data: result
        });
    }
    catch (error) {
      return next(error);
    }
  }
}

module.exports =
  AuthController;