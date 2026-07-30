const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

function normalizeRequiredText(
  value,
  fieldName
) {
  if (typeof value !== 'string') {
    throw new ValidationError(
      `${fieldName} phải là chuỗi.`
    );
  }

  return value
    .trim()
    .replace(
      /\s+/g,
      ' '
    );
}

function validateLength(
  value,
  fieldName,
  minimum,
  maximum
) {
  if (
    value.length < minimum ||
    value.length > maximum
  ) {
    throw new ValidationError(
      `${fieldName} phải có từ ${minimum} đến ${maximum} ký tự.`
    );
  }
}

function normalizePhoneNumber(
  value
) {
  if (typeof value !== 'string') {
    throw new ValidationError(
      'Số điện thoại phải là chuỗi.'
    );
  }

  const normalizedPhoneNumber =
    value
      .trim()
      .replace(
        /[\s().-]/g,
        ''
      );

  if (
    !/^\+?\d{8,15}$/.test(
      normalizedPhoneNumber
    )
  ) {
    throw new ValidationError(
      'Số điện thoại phải có từ 8 đến 15 chữ số và có thể bắt đầu bằng dấu +.'
    );
  }

  return normalizedPhoneNumber;
}

class CreateAddressCommand {
  constructor({
    userId,
    recipientName,
    phoneNumber,
    addressDetail,
    city,
    isDefault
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

    const normalizedRecipientName =
      normalizeRequiredText(
        recipientName,
        'Tên người nhận'
      );

    validateLength(
      normalizedRecipientName,
      'Tên người nhận',
      2,
      255
    );

    const normalizedPhoneNumber =
      normalizePhoneNumber(
        phoneNumber
      );

    const normalizedAddressDetail =
      normalizeRequiredText(
        addressDetail,
        'Địa chỉ chi tiết'
      );

    validateLength(
      normalizedAddressDetail,
      'Địa chỉ chi tiết',
      5,
      1000
    );

    const normalizedCity =
      normalizeRequiredText(
        city,
        'Tỉnh hoặc thành phố'
      );

    validateLength(
      normalizedCity,
      'Tỉnh hoặc thành phố',
      2,
      100
    );

    if (
      isDefault !== undefined &&
      typeof isDefault !== 'boolean'
    ) {
      throw new ValidationError(
        'isDefault phải là true hoặc false.'
      );
    }

    this.userId =
      parsedUserId;

    this.recipientName =
      normalizedRecipientName;

    this.phoneNumber =
      normalizedPhoneNumber;

    this.addressDetail =
      normalizedAddressDetail;

    this.city =
      normalizedCity;

    this.isDefault =
      isDefault === true;
  }
}

module.exports =
  CreateAddressCommand;