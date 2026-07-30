const ReviewValidationError =
  require(
    '../../../domain/errors/ReviewValidationError'
  );

class CreateProductReviewCommand {
  constructor({
    productId,
    userId,
    rating,
    body,
    images = []
  } = {}) {
    const normalizedProductId =
      String(productId || '')
        .trim();

    const normalizedUserId =
      String(userId || '')
        .trim();

    const parsedRating =
      Number.parseInt(
        String(rating),
        10
      );

    const normalizedBody =
      String(body || '')
        .trim();

    if (
      !/^\d+$/.test(
        normalizedProductId
      )
    ) {
      throw new ReviewValidationError(
        'ID sản phẩm không hợp lệ.'
      );
    }

    if (
      !/^\d+$/.test(
        normalizedUserId
      )
    ) {
      throw new ReviewValidationError(
        'Người dùng không hợp lệ.'
      );
    }

    if (
      !Number.isInteger(
        parsedRating
      ) ||
      parsedRating < 1 ||
      parsedRating > 5
    ) {
      throw new ReviewValidationError(
        'Điểm đánh giá phải từ 1 đến 5.'
      );
    }

    if (
      normalizedBody.length < 5 ||
      normalizedBody.length > 2000
    ) {
      throw new ReviewValidationError(
        'Nội dung đánh giá phải từ 5 đến 2000 ký tự.'
      );
    }

    if (!Array.isArray(images)) {
      throw new ReviewValidationError(
        'Danh sách hình ảnh không hợp lệ.'
      );
    }

    const normalizedImages =
      [
        ...new Set(
          images
            .map(
              image =>
                String(image || '')
                  .trim()
            )
            .filter(Boolean)
        )
      ];

    if (
      normalizedImages.length > 5
    ) {
      throw new ReviewValidationError(
        'Mỗi đánh giá chỉ được tối đa 5 hình ảnh.'
      );
    }

    for (
      const imageUrl of
      normalizedImages
    ) {
      if (
        imageUrl.length > 500 ||
        !(
          imageUrl.startsWith(
            'https://'
          ) ||
          imageUrl.startsWith(
            'http://'
          ) ||
          imageUrl.startsWith('/')
        )
      ) {
        throw new ReviewValidationError(
          'URL hình ảnh đánh giá không hợp lệ.'
        );
      }
    }

    this.productId =
      normalizedProductId;

    this.userId =
      normalizedUserId;

    this.rating =
      parsedRating;

    this.body =
      normalizedBody;

    this.images =
      Object.freeze(
        normalizedImages
      );

    Object.freeze(this);
  }
}

module.exports =
  CreateProductReviewCommand;