const AppError =
  require(
    '../../../../shared/domain/errors/AppError'
  );

class ReviewNotAllowedError
  extends AppError {
  constructor(
    message =
      'Bạn chỉ có thể đánh giá sản phẩm đã mua và đã nhận hàng.'
  ) {
    super({
      message,

      code:
        'REVIEW_NOT_ALLOWED',

      statusCode:
        403,

      details:
        null
    });
  }
}

module.exports =
  ReviewNotAllowedError;
