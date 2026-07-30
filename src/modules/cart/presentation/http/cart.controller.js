const GetCurrentCartQuery = require(
  '../../application/queries/get-current-cart/GetCurrentCartQuery'
);

const AddCartItemCommand = require(
  '../../application/commands/add-cart-item/AddCartItemCommand'
);

const RemoveCartItemCommand = require(
  '../../application/commands/remove-cart-item/RemoveCartItemCommand'
);

const UpdateCartItemQuantityCommand = require(
  '../../application/commands/update-cart-item-quantity/UpdateCartItemQuantityCommand'
);

const {
  presentCurrentCart
} = require(
  './cart.presenter'
);

class CartController {
  constructor(
    commandBus,
    queryBus
  ) {
    if (!commandBus) {
      throw new TypeError(
        'CartController yêu cầu commandBus.'
      );
    }

    if (!queryBus) {
      throw new TypeError(
        'CartController yêu cầu queryBus.'
      );
    }

    this.commandBus =
      commandBus;

    this.queryBus =
      queryBus;

    this.getCurrentCart =
      this.getCurrentCart.bind(this);

    this.addCartItem =
      this.addCartItem.bind(this);

    this.removeCartItem =
      this.removeCartItem.bind(this);

    this.updateCartItemQuantity =
      this.updateCartItemQuantity.bind(this);
  }

  async getCurrentCart(
    request,
    response,
    next
  ) {
    try {
      const query =
        new GetCurrentCartQuery({
          userId:
            request.user.id
        });

      const result =
        await this.queryBus.execute(
          query
        );

      return response
        .status(200)
        .json({
          success: true,
          data:
            presentCurrentCart(result)
        });
    }
    catch (error) {
      return next(error);
    }
  }

  async addCartItem(
    request,
    response,
    next
  ) {
    try {
      const command =
        new AddCartItemCommand({
          userId:
            request.user.id,

          variantId:
            request.body?.variantId,

          quantity:
            request.body?.quantity
        });

      const result =
        await this.commandBus.execute(
          command
        );

      return response
        .status(
          result.created
            ? 201
            : 200
        )
        .json({
          success: true,
          data:
            presentCurrentCart(
              result.cart
            )
        });
    }
    catch (error) {
      return next(error);
    }
  }

  async updateCartItemQuantity(
    request,
    response,
    next
  ) {
    try {
      const command =
        new UpdateCartItemQuantityCommand({
          userId:
            request.user.id,

          cartItemId:
            request.params.cartItemId,

          quantity:
            request.body?.quantity
        });

      const result =
        await this.commandBus.execute(
          command
        );

      return response
        .status(200)
        .json({
          success: true,

          data:
            presentCurrentCart(
              result
            )
        });
    }
    catch (error) {
      return next(error);
    }
  }
  async removeCartItem(
    request,
    response,
    next
  ) {
    try {
      const command =
        new RemoveCartItemCommand({
          userId:
            request.user.id,

          cartItemId:
            request.params.cartItemId
        });

      const result =
        await this.commandBus.execute(
          command
        );

      return response
        .status(200)
        .json({
          success: true,
          data:
            presentCurrentCart(result)
        });
    }
    catch (error) {
      return next(error);
    }
  }
}

module.exports =
  CartController;