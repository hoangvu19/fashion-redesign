class ProductReviewsResponseDto {
  constructor({
    productId,
    summary,
    items,
    pagination,
    filter
  }) {
    this.productId =
      productId;

    this.summary =
      summary;

    this.items =
      items;

    this.pagination =
      pagination;

    this.filter =
      filter;
  }
}

module.exports =
  ProductReviewsResponseDto;