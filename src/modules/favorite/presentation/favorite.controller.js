const ValidationError = require(
  '../../../shared/domain/errors/ValidationError'
);

function positiveInteger(value, field, fallback, maximum = null) {
  const number = Number(value ?? fallback);
  if (
    !Number.isSafeInteger(number) ||
    number <= 0 ||
    (maximum && number > maximum)
  ) {
    throw new ValidationError(`${field} không hợp lệ.`);
  }
  return number;
}

class FavoriteController {
  constructor(repository) {
    this.repository = repository;
    this.list = this.list.bind(this);
    this.add = this.add.bind(this);
    this.remove = this.remove.bind(this);
  }

  async list(request, response, next) {
    try {
      const result = await this.repository.list({
        userId: request.user.id,
        page: positiveInteger(request.query.page, 'page', 1),
        pageSize: positiveInteger(request.query.pageSize, 'pageSize', 20, 50)
      });
      return response.status(200).json({ success: true, data: result });
    } catch (error) {
      return next(error);
    }
  }

  async add(request, response, next) {
    try {
      const result = await this.repository.add({
        userId: positiveInteger(request.user.id, 'userId'),
        productId: positiveInteger(request.params.productId, 'productId')
      });
      return response.status(result.created ? 201 : 200).json({
        success: true,
        data: result
      });
    } catch (error) {
      return next(error);
    }
  }

  async remove(request, response, next) {
    try {
      const result = await this.repository.remove({
        userId: positiveInteger(request.user.id, 'userId'),
        productId: positiveInteger(request.params.productId, 'productId')
      });
      return response.status(200).json({ success: true, data: result });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = FavoriteController;
