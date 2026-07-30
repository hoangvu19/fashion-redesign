const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

const ALLOWED_STATUSES = new Set([
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPING',
  'DELIVERED',
  'CANCELLED'
]);

class ListOrdersQuery {
  constructor({
    userId,
    page = 1,
    pageSize = 10,
    status = null
  } = {}) {
    this.userId = Number(userId);
    this.page = Number(page);
    this.pageSize = Number(pageSize);
    this.status = status
      ? String(status).trim().toUpperCase()
      : null;

    if (!Number.isSafeInteger(this.userId) || this.userId <= 0) {
      throw new ValidationError('User ID không hợp lệ.');
    }

    if (!Number.isSafeInteger(this.page) || this.page <= 0) {
      throw new ValidationError('page phải là số nguyên dương.');
    }

    if (
      !Number.isSafeInteger(this.pageSize) ||
      this.pageSize <= 0 ||
      this.pageSize > 50
    ) {
      throw new ValidationError('pageSize phải từ 1 đến 50.');
    }

    if (this.status && !ALLOWED_STATUSES.has(this.status)) {
      throw new ValidationError('Trạng thái đơn hàng không hợp lệ.');
    }
  }
}

module.exports = ListOrdersQuery;
