const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

class RemoveCartItemCommand {
  constructor({
    userId,
    cartItemId
  } = {}) {
    const parsedUserId =
      Number(userId);

    if (
      !Number.isSafeInteger(parsedUserId) ||
      parsedUserId <= 0
    ) {
      throw new ValidationError(
        'User ID không hợp lệ.'
      );
    }

    const normalizedCartItemId =
      String(cartItemId ?? '').trim();

    if (
      !/^[1-9]\d*$/.test(
        normalizedCartItemId
      )
    ) {
      throw new ValidationError(
        'Cart Item ID không hợp lệ.'
      );
    }

    if (
      normalizedCartItemId.length > 30
    ) {
      throw new ValidationError(
        'Cart Item ID vượt quá giới hạn.'
      );
    }

    this.userId =
      parsedUserId;

    this.cartItemId =
      normalizedCartItemId;
  }
}

module.exports =
  RemoveCartItemCommand;