const CreateOrderCommand = require(
  './CreateOrderCommand'
);

class CreateOrderHandler {
  constructor(
    orderWriteRepository
  ) {
    if (
      !orderWriteRepository ||
      typeof orderWriteRepository
        .createOrderFromCart !==
        'function'
    ) {
      throw new TypeError(
        'CreateOrderHandler yêu cầu orderWriteRepository hợp lệ.'
      );
    }

    this.orderWriteRepository =
      orderWriteRepository;
  }

  async handle(
    command
  ) {
    if (
      !(
        command instanceof
        CreateOrderCommand
      )
    ) {
      throw new TypeError(
        'CreateOrderHandler yêu cầu CreateOrderCommand.'
      );
    }

    return this.orderWriteRepository
      .createOrderFromCart({
        userId:
          command.userId,

        addressId:
          command.addressId,

        paymentMethod:
          command.paymentMethod,

        voucherCode:
          command.voucherCode
      });
  }
}

module.exports =
  CreateOrderHandler;