class CheckoutReadRepository {
  async findCartItemsByUserId(
    _userId
  ) {
    throw new Error(
      `${this.constructor.name}.findCartItemsByUserId() chưa được triển khai.`
    );
  }

  async findDefaultAddressByUserId(
    _userId
  ) {
    throw new Error(
      `${this.constructor.name}.findDefaultAddressByUserId() chưa được triển khai.`
    );
  }

  async findInventoryByVariantIds(
    _variantIds
  ) {
    throw new Error(
      `${this.constructor.name}.findInventoryByVariantIds() chưa được triển khai.`
    );
  }
}

module.exports =
  CheckoutReadRepository;