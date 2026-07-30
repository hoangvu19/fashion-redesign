const AuthenticationError = require(
  '../../../../../shared/domain/errors/AuthenticationError'
);

const ConflictError = require(
  '../../../../../shared/domain/errors/ConflictError'
);

const NotFoundError = require(
  '../../../../../shared/domain/errors/NotFoundError'
);

const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

class AddCartItemHandler {
  constructor(cartRepository) {
    if (!cartRepository) {
      throw new TypeError(
        'AddCartItemHandler yêu cầu cartRepository.'
      );
    }

    this.cartRepository =
      cartRepository;
  }

  async handle(command) {
    const result =
      await this.cartRepository
        .addItem({
          userId:
            command.userId,

          variantId:
            command.variantId,

          quantity:
            command.quantity
        });

    switch (result.status) {
      case 'USER_NOT_FOUND':
        throw new AuthenticationError(
          'Tài khoản không còn tồn tại.'
        );

      case 'VARIANT_NOT_FOUND':
        throw new NotFoundError(
          'Không tìm thấy biến thể sản phẩm.',
          'CART_VARIANT_NOT_FOUND'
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

      case 'QUANTITY_LIMIT_EXCEEDED':
        throw new ValidationError(
          'Tổng số lượng sản phẩm trong giỏ vượt quá giới hạn cho phép.'
        );

      case 'SUCCESS':
        break;

      default:
        throw new Error(
          'Không thể xác định kết quả thêm sản phẩm vào giỏ.'
        );
    }

    if (!result.cart) {
      throw new Error(
        'Không thể tải lại giỏ hàng sau khi thêm sản phẩm.'
      );
    }

    return {
      cart:
        result.cart,

      created:
        Boolean(result.created)
    };
  }
}

module.exports =
  AddCartItemHandler;