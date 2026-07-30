const ConflictError = require(
  '../../../../../shared/domain/errors/ConflictError'
);

const NotFoundError = require(
  '../../../../../shared/domain/errors/NotFoundError'
);

class UpdateCartItemQuantityHandler {
  constructor(
    cartItemWriteRepository,
    cartRepository
  ) {
    if (!cartItemWriteRepository) {
      throw new TypeError(
        'UpdateCartItemQuantityHandler yêu cầu cartItemWriteRepository.'
      );
    }

    if (!cartRepository) {
      throw new TypeError(
        'UpdateCartItemQuantityHandler yêu cầu cartRepository.'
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
        .updateQuantity({
          userId:
            command.userId,

          cartItemId:
            command.cartItemId,

          quantity:
            command.quantity
        });

    switch (result.status) {
      case 'CART_ITEM_NOT_FOUND':
        throw new NotFoundError(
          'Không tìm thấy sản phẩm trong giỏ hàng.',
          'CART_ITEM_NOT_FOUND'
        );

      case 'NOT_PURCHASABLE':
        throw new ConflictError(
          'Sản phẩm hoặc cửa hàng hiện không thể bán.',
          'CART_ITEM_NOT_PURCHASABLE'
        );

      case 'INSUFFICIENT_STOCK':
        throw new ConflictError(
          `Số lượng tồn kho không đủ. Hiện còn ${result.availableStock} sản phẩm.`,
          'CART_INSUFFICIENT_STOCK'
        );

      case 'SUCCESS':
        break;

      default:
        throw new Error(
          'Không thể cập nhật số lượng sản phẩm.'
        );
    }

    const cart =
      await this.cartRepository
        .findCurrentByUserId(
          command.userId
        );

    if (!cart) {
      throw new Error(
        'Không thể tải lại giỏ hàng.'
      );
    }

    return cart;
  }
}

module.exports =
  UpdateCartItemQuantityHandler;