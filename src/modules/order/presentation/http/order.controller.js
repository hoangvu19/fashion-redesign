const CreateOrderCommand = require(
  '../../application/commands/create-order/CreateOrderCommand'
);

const {
  presentCreatedOrder,
  presentOrderList,
  presentOrderDetail
} = require(
  './order.presenter'
);
const ListOrdersQuery = require(
  '../../application/queries/list-orders/ListOrdersQuery'
);
const GetOrderDetailQuery = require(
  '../../application/queries/get-order-detail/GetOrderDetailQuery'
);

class OrderController {
  constructor(
    commandBus,
    queryBus
  ) {
    if (
      !commandBus ||
      typeof commandBus.execute !==
        'function'
    ) {
      throw new TypeError(
        'OrderController yêu cầu commandBus hợp lệ.'
      );
    }

    this.commandBus =
      commandBus;
    this.queryBus =
      queryBus;

    this.createOrder =
      this.createOrder.bind(this);
    this.listOrders =
      this.listOrders.bind(this);
    this.getOrderDetail =
      this.getOrderDetail.bind(this);
  }

  async listOrders(request, response, next) {
    try {
      const result = await this.queryBus.execute(
        new ListOrdersQuery({
          userId: request.user.id,
          page: request.query.page,
          pageSize: request.query.pageSize,
          status: request.query.status
        })
      );
      return response.status(200).json({
        success: true,
        data: presentOrderList(result)
      });
    } catch (error) {
      return next(error);
    }
  }

  async getOrderDetail(request, response, next) {
    try {
      const result = await this.queryBus.execute(
        new GetOrderDetailQuery({
          userId: request.user.id,
          orderId: request.params.orderId
        })
      );
      return response.status(200).json({
        success: true,
        data: presentOrderDetail(result)
      });
    } catch (error) {
      return next(error);
    }
  }

  async createOrder(
    request,
    response,
    next
  ) {
    try {
      const command =
        new CreateOrderCommand({
          userId:
            request.user.id,

          addressId:
            request.body?.addressId,

          paymentMethod:
            request.body
              ?.paymentMethod ??
            'COD',

          voucherCode:
            request.body
              ?.voucherCode ??
            null
        });

      const result =
        await this.commandBus.execute(
          command
        );

      return response
        .status(201)
        .json({
          success: true,

          data:
            presentCreatedOrder(
              result
            )
        });
    }
    catch (error) {
      return next(error);
    }
  }
}

module.exports =
  OrderController;
