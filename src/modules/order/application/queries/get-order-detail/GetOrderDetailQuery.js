const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

class GetOrderDetailQuery {
  constructor({ userId, orderId } = {}) {
    this.userId = Number(userId);
    this.orderId = String(orderId || '').trim();

    if (!Number.isSafeInteger(this.userId) || this.userId <= 0) {
      throw new ValidationError('User ID không hợp lệ.');
    }

    if (!this.orderId || this.orderId.length > 100) {
      throw new ValidationError('Order ID không hợp lệ.');
    }
  }
}

module.exports = GetOrderDetailQuery;
