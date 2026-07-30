class ReviewReadRepository {
  async productExists(
    _productId
  ) {
    throw new Error(
      'ReviewReadRepository.productExists chưa được triển khai.'
    );
  }

  async findReviews(
    _query
  ) {
    throw new Error(
      'ReviewReadRepository.findReviews chưa được triển khai.'
    );
  }

  async countReviews(
    _query
  ) {
    throw new Error(
      'ReviewReadRepository.countReviews chưa được triển khai.'
    );
  }

  async findSummary(
    _productId
  ) {
    throw new Error(
      'ReviewReadRepository.findSummary chưa được triển khai.'
    );
  }

  async findImages(
    _productId
  ) {
    throw new Error(
      'ReviewReadRepository.findImages chưa được triển khai.'
    );
  }
}

module.exports =
  ReviewReadRepository;