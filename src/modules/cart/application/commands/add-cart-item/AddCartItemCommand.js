const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

const SQL_INT_MAX =
  2147483647;

function normalizeVariantId(
  value
) {
  if (typeof value !== 'string') {
    throw new ValidationError(
      'Variant ID phải là chuỗi.'
    );
  }

  const normalizedValue =
    value.trim();

  if (!normalizedValue) {
    throw new ValidationError(
      'Vui lòng chọn biến thể sản phẩm.'
    );
  }

  if (
    normalizedValue.length > 100
  ) {
    throw new ValidationError(
      'Variant ID không được vượt quá 100 ký tự.'
    );
  }

  return normalizedValue;
}

function parseQuantity(
  value
) {
  let normalizedValue =
    value;

  if (typeof value === 'string') {
    normalizedValue =
      value.trim();

    if (
      !/^\d+$/.test(
        normalizedValue
      )
    ) {
      throw new ValidationError(
        'Số lượng sản phẩm phải là số nguyên từ 1 trở lên.'
      );
    }
  }
  else if (
    typeof value !== 'number'
  ) {
    throw new ValidationError(
      'Số lượng sản phẩm phải là số nguyên từ 1 trở lên.'
    );
  }

  const parsedQuantity =
    Number(normalizedValue);

  if (
    !Number.isSafeInteger(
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
    SQL_INT_MAX
  ) {
    throw new ValidationError(
      'Số lượng sản phẩm vượt quá giới hạn cho phép.'
    );
  }

  return parsedQuantity;
}

class AddCartItemCommand {
  constructor({
    userId,
    variantId,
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

    this.userId =
      parsedUserId;

    this.variantId =
      normalizeVariantId(
        variantId
      );

    this.quantity =
      parseQuantity(
        quantity
      );
  }
}

module.exports =
  AddCartItemCommand;