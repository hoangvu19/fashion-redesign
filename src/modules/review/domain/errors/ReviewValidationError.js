const AppError =
  require(
    '../../../../shared/domain/errors/AppError'
  );

class ReviewValidationError
  extends AppError {
  constructor(
    message,
    details = null
  ) {
    super({
      message,

      code:
        'REVIEW_VALIDATION_ERROR',

      statusCode:
        400,

      details
    });
  }
}

module.exports =
  ReviewValidationError;
