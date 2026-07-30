const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

class UpdateCartItemQuantityCommand {
  constructor({
    userId,
    cartItemId,
    quantity
  } = {}) {
    const parsedUserId =
      Number(userId);

    if (
      !Number.isSafeInteger(
        parsedUserId
      ) ||
      parsedUserId <= 0
    ) {
      throw new ValidationError(
        'User ID không hợp lệ.'
      );
    }

    const normalizedCartItemId =
      String(
        cartItemId ?? ''
      ).trim();

    if (
      !/^[1-9]\d*$/.test(
        normalizedCartItemId
      ) ||
      normalizedCartItemId.length > 30
    ) {
      throw new ValidationError(
        'Cart Item ID không hợp lệ.'
      );
    }

    const parsedQuantity =
      Number(quantity);

    if (
      !Number.isInteger(
        parsedQuantity
      ) ||
      parsedQuantity < 1
    ) {
      throw new ValidationError(
        'Số lượng sản phẩm phải là số nguyên từ 1 trở lên.'
      );
    }

    if (
      parsedQuantity >
      2147483647
    ) {
      throw new ValidationError(
        'Số lượng sản phẩm vượt quá giới hạn.'
      );
    }

    this.userId =
      parsedUserId;

    this.cartItemId =
      normalizedCartItemId;

    this.quantity =
      parsedQuantity;
  }
}

module.exports =
  UpdateCartItemQuantityCommand;