function parsePositiveInteger(
  value,
  fallback,
  maximum
) {
  const parsedValue =
    Number.parseInt(
      String(value ?? ''),
      10
    );

  if (
    !Number.isInteger(parsedValue) ||
    parsedValue <= 0
  ) {
    return fallback;
  }

  return Math.min(
    parsedValue,
    maximum
  );
}

class GetHomePageQuery {
  constructor({
    limit,
    sectionLimit,
    categoryLimit,
    vendorLimit
  } = {}) {
    this.sectionLimit =
      parsePositiveInteger(
        sectionLimit ?? limit,
        5,
        20
      );

    this.categoryLimit =
      parsePositiveInteger(
        categoryLimit,
        18,
        50
      );

    this.vendorLimit =
      parsePositiveInteger(
        vendorLimit,
        6,
        20
      );

    Object.freeze(this);
  }
}

module.exports =
  GetHomePageQuery;