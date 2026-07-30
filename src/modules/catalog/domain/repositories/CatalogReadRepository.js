class CatalogReadRepository {
  async findCategories() {
    throw new Error(
      'findCategories chưa được triển khai.'
    );
  }

  async findProducts() {
    throw new Error(
      'findProducts chưa được triển khai.'
    );
  }

  async countProducts() {
    throw new Error(
      'countProducts chưa được triển khai.'
    );
  }

  async findProductById() {
    throw new Error(
      'findProductById chưa được triển khai.'
    );
  }

  async findImagesByProductId() {
    throw new Error(
      'findImagesByProductId chưa được triển khai.'
    );
  }

  async findVariantsByProductId() {
    throw new Error(
      'findVariantsByProductId chưa được triển khai.'
    );
  }
}

module.exports =
  CatalogReadRepository;