const AuthenticationError = require(
  '../../../../../shared/domain/errors/AuthenticationError'
);

const NotFoundError = require(
  '../../../../../shared/domain/errors/NotFoundError'
);

class RemoveCartItemHandler {
  constructor(
    cartItemWriteRepository,
    cartRepository
  ) {
    if (!cartItemWriteRepository) {
      throw new TypeError(
        'RemoveCartItemHandler yêu cầu cartItemWriteRepository.'
      );
    }

    if (!cartRepository) {
      throw new TypeError(
        'RemoveCartItemHandler yêu cầu cartRepository.'
      );
    }

    this.cartItemWriteRepository =
      cartItemWriteRepository;

    this.cartRepository =
      cartRepository;
  }

  async handle(command) {
    const result =
      await this.cartItemWriteRepository
        .removeItem({
          userId:
            command.userId,

          cartItemId:
            command.cartItemId
        });

    if (
      result.status ===
      'CART_ITEM_NOT_FOUND'
    ) {
      throw new NotFoundError(
        'Không tìm thấy sản phẩm trong giỏ hàng.',
        'CART_ITEM_NOT_FOUND'
      );
    }

    if (
      result.status !==
      'SUCCESS'
    ) {
      throw new Error(
        'Không thể gỡ sản phẩm khỏi giỏ hàng.'
      );
    }

    const cart =
      await this.cartRepository
        .findCurrentByUserId(
          command.userId
        );

    if (!cart) {
      throw new AuthenticationError(
        'Tài khoản không còn tồn tại.'
      );
    }

    return cart;
  }
}

module.exports =
  RemoveCartItemHandler;