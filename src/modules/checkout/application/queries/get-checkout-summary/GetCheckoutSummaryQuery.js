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
    !Number.isSafeInteger(parsedValue) ||
    parsedValue <= 0
  ) {
    throw new ValidationError(
      `${fieldName} phải là số nguyên dương.`
    );
  }

  return parsedValue;
}

class GetCheckoutSummaryQuery {
  constructor({
    userId
  } = {}) {
    this.userId =
      parsePositiveInteger(
        userId,
        'userId'
      );

    Object.freeze(this);
  }
}

module.exports =
  GetCheckoutSummaryQuery;