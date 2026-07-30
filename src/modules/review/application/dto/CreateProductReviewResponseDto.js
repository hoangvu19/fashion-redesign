class CreateProductReviewResponseDto {
  constructor({
    id,
    productId,
    userId,
    orderId,
    rating,
    body,
    images,
    createdAt
  }) {
    this.id =
      id;

    this.productId =
      productId;

    this.userId =
      userId;

    this.orderId =
      orderId;

    this.rating =
      rating;

    this.body =
      body;

    this.images =
      images;

    this.createdAt =
      createdAt;
  }
}

module.exports =
  CreateProductReviewResponseDto;