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

class SetDefaultAddressCommand {
  constructor({
    userId,
    addressId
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
  }
}

module.exports =
  SetDefaultAddressCommand;