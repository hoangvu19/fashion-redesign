class ListOrdersHandler {
  constructor(orderReadRepository) {
    this.orderReadRepository = orderReadRepository;
  }

  async handle(query) {
    return this.orderReadRepository.listByUser(query);
  }
}

module.exports = ListOrdersHandler;
