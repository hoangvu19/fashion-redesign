const ValidationError = require(
  '../../../shared/domain/errors/ValidationError'
);

function pageValue(value, fallback, maximum = null) {
  const number = Number(value ?? fallback);
  if (
    !Number.isSafeInteger(number) ||
    number <= 0 ||
    (maximum && number > maximum)
  ) {
    throw new ValidationError('Tham số phân trang không hợp lệ.');
  }
  return number;
}

class VoucherController {
  constructor(repository) {
    this.repository = repository;
    this.list = this.list.bind(this);
  }

  async list(request, response, next) {
    try {
      const result = await this.repository.list({
        userId: request.user.id,
        page: pageValue(request.query.page, 1),
        pageSize: pageValue(request.query.pageSize, 20, 50)
      });
      return response.status(200).json({ success: true, data: result });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = VoucherController;
