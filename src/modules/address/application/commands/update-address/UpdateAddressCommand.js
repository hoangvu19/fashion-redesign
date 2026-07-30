const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

function parsePositiveInteger(
  value,
  fieldName
) {
  if (
    typeof value !== 'string' &&
    typeof value !== 'number'
  ) {
    throw new ValidationError(
      `${fieldName} không hợp lệ.`
    );
  }

  const normalizedValue =
    typeof value === 'string'
      ? value.trim()
      : value;

  if (
    normalizedValue === '' ||
    (
      typeof normalizedValue ===
        'string' &&
      !/^\d+$/.test(
        normalizedValue
      )
    )
  ) {
    throw new ValidationError(
      `${fieldName} không hợp lệ.`
    );
  }

  const parsedValue =
    Number(normalizedValue);

  if (
    !Number.isSafeInteger(
      parsedValue
    ) ||
    parsedValue <= 0
  ) {
    throw new ValidationError(
      `${fieldName} không hợp lệ.`
    );
  }

  return parsedValue;
}

function normalizeOptionalText(
  value,
  fieldName,
  minimumLength,
  maximumLength
) {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'string') {
    throw new ValidationError(
      `${fieldName} phải là chuỗi.`
    );
  }

  const normalizedValue =
    value
      .trim()
      .replace(
        /\s+/g,
        ' '
      );

  if (
    normalizedValue.length <
      minimumLength ||
    normalizedValue.length >
      maximumLength
  ) {
    throw new ValidationError(
      `${fieldName} phải có từ ${minimumLength} đến ${maximumLength} ký tự.`
    );
  }

  return normalizedValue;
}

function normalizeOptionalPhoneNumber(
  value
) {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'string') {
    throw new ValidationError(
      'Số điện thoại phải là chuỗi.'
    );
  }

  const normalizedValue =
    value
      .trim()
      .replace(
        /[\s().-]/g,
        ''
      );

  if (
    !/^\+?\d{8,15}$/.test(
      normalizedValue
    )
  ) {
    throw new ValidationError(
      'Số điện thoại phải có từ 8 đến 15 chữ số và có thể bắt đầu bằng dấu +.'
    );
  }

  return normalizedValue;
}

class UpdateAddressCommand {
  constructor({
    userId,
    addressId,
    recipientName,
    phoneNumber,
    addressDetail,
    city
  } = {}) {
    this.userId =
      parsePositiveInteger(
        userId,
        'User ID'
      );

    this.addressId =
      parsePositiveInteger(
        addressId,
        'Address ID'
      );

    this.recipientName =
      normalizeOptionalText(
        recipientName,
        'Tên người nhận',
        2,
        255
      );

    this.phoneNumber =
      normalizeOptionalPhoneNumber(
        phoneNumber
      );

    this.addressDetail =
      normalizeOptionalText(
        addressDetail,
        'Địa chỉ chi tiết',
        5,
        1000
      );

    this.city =
      normalizeOptionalText(
        city,
        'Tỉnh hoặc thành phố',
        2,
        100
      );

    const hasChanges =
      this.recipientName !==
        undefined ||
      this.phoneNumber !==
        undefined ||
      this.addressDetail !==
        undefined ||
      this.city !==
        undefined;

    if (!hasChanges) {
      throw new ValidationError(
        'Vui lòng cung cấp ít nhất một thông tin địa chỉ cần cập nhật.'
      );
    }
  }
}

module.exports =
  UpdateAddressCommand;