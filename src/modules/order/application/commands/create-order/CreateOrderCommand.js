const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

const SUPPORTED_PAYMENT_METHODS =
  new Set([
    'COD'
  ]);

function parsePositiveInteger(
  value,
  fieldName
) {
  if (
    typeof value !== 'string' &&
    typeof value !== 'number'
  ) {
    throw new ValidationError(
      `${fieldName} phải là số nguyên dương.`
    );
  }

  if (
    typeof value === 'string' &&
    !/^\d+$/.test(value.trim())
  ) {
    throw new ValidationError(
      `${fieldName} phải là số nguyên dương.`
    );
  }

  const parsedValue =
    Number(value);

  if (
    !Number.isSafeInteger(
      parsedValue
    ) ||
    parsedValue <= 0
  ) {
    throw new ValidationError(
      `${fieldName} phải là số nguyên dương.`
    );
  }

  return parsedValue;
}

function normalizePaymentMethod(
  value
) {
  const normalized =
    String(value || 'COD')
      .trim()
      .toUpperCase();

  if (
    !SUPPORTED_PAYMENT_METHODS.has(
      normalized
    )
  ) {
    throw new ValidationError(
      'Hiện tại paymentMethod chỉ hỗ trợ COD.'
    );
  }

  return normalized;
}

function normalizeVoucherCode(
  value
) {
  if (
    value === undefined ||
    value === null ||
    String(value).trim() === ''
  ) {
    return null;
  }

  const normalized =
    String(value)
      .trim()
      .toUpperCase();

  if (normalized.length > 50) {
    throw new ValidationError(
      'voucherCode không được vượt quá 50 ký tự.'
    );
  }

  if (
    /[\u0000-\u001F\u007F]/.test(
      normalized
    )
  ) {
    throw new ValidationError(
      'voucherCode chứa ký tự không hợp lệ.'
    );
  }

  return normalized;
}

class CreateOrderCommand {
  constructor({
    userId,
    addressId,
    paymentMethod = 'COD',
    voucherCode = null
  } = {}) {
    this.userId =
      parsePositiveInteger(
        userId,
        'userId'
      );

    this.addressId =
      parsePositiveInteger(
        addressId,
        'addressId'
      );

    this.paymentMethod =
      normalizePaymentMethod(
        paymentMethod
      );

    this.voucherCode =
      normalizeVoucherCode(
        voucherCode
      );

    Object.freeze(this);
  }
}

module.exports =
  CreateOrderCommand;