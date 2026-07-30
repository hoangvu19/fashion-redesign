class OrderWriteRepository {
  /**
   * Tạo đơn hàng từ giỏ hàng hiện tại của người dùng.
   *
   * Việc triển khai bắt buộc phải thực hiện trong một
   * database transaction duy nhất.
   *
   * @param {Object} input
   * @param {number} input.userId
   * @param {number} input.addressId
   * @param {'COD'} input.paymentMethod
   * @param {string|null} input.voucherCode
   *
   * @returns {Promise<Object>}
   */
  async createOrderFromCart(
    _input
  ) {
    throw new Error(
      `${this.constructor.name}.createOrderFromCart() chưa được triển khai.`
    );
  }
}

module.exports =
  OrderWriteRepository;