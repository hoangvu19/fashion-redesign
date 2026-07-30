class CartItemWriteRepository {
  async updateQuantity(_input) {
    throw new Error(
      `${this.constructor.name}.updateQuantity() chưa được triển khai.`
    );
  }

  async removeItem(_input) {
    throw new Error(
      `${this.constructor.name}.removeItem() chưa được triển khai.`
    );
  }
}

module.exports =
  CartItemWriteRepository;