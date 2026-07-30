class CatalogValidationError
  extends Error {
  constructor(
    message,
    details = null
  ) {
    super(message);

    this.name =
      'CatalogValidationError';

    this.code =
      'CATALOG_VALIDATION_ERROR';

    this.statusCode =
      400;

    this.details =
      details;

    Error.captureStackTrace?.(
      this,
      CatalogValidationError
    );
  }
}

module.exports =
  CatalogValidationError;