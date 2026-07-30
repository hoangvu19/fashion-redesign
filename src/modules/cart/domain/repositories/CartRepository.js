class CartRepository {
  async findCurrentByUserId(_userId) {
    throw new Error(
      `${this.constructor.name}.findCurrentByUserId() chưa được triển khai.`
    );
  }

  async addItem(_input) {
    throw new Error(
      `${this.constructor.name}.addItem() chưa được triển khai.`
    );
  }
}

module.exports =
  CartRepository;