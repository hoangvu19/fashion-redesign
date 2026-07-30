const AuthenticationError = require(
  '../../../../../shared/domain/errors/AuthenticationError'
);

class GetCurrentCartHandler {
  constructor(cartRepository) {
    if (!cartRepository) {
      throw new TypeError(
        'GetCurrentCartHandler yêu cầu cartRepository.'
      );
    }

    this.cartRepository =
      cartRepository;
  }

  async handle(query) {
    const result =
      await this.cartRepository
        .findCurrentByUserId(
          query.userId
        );

    if (!result) {
      throw new AuthenticationError(
        'Tài khoản không còn tồn tại.'
      );
    }

    return result;
  }
}

module.exports =
  GetCurrentCartHandler;