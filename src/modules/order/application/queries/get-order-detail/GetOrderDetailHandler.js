const NotFoundError = require(
  '../../../../../shared/domain/errors/NotFoundError'
);

class GetOrderDetailHandler {
  constructor(orderReadRepository) {
    this.orderReadRepository = orderReadRepository;
  }

  async handle(query) {
    const order = await this.orderReadRepository.findDetailByUser(query);

    if (!order) {
      throw new NotFoundError(
        'Không tìm thấy đơn hàng.',
        'ORDER_NOT_FOUND'
      );
    }

    return order;
  }
}

module.exports = GetOrderDetailHandler;
