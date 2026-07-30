const AppError =
  require(
    '../../../../shared/domain/errors/AppError'
  );

class ReviewConflictError
  extends AppError {
  constructor(
    message =
      'Bạn đã đánh giá sản phẩm này.'
  ) {
    super({
      message,

      code:
        'REVIEW_ALREADY_EXISTS',

      statusCode:
        409,

      details:
        null
    });
  }
}

module.exports =
  ReviewConflictError;
