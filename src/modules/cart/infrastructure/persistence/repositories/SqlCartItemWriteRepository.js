const sql = require('mssql');

const CartItemWriteRepository = require(
  '../../../domain/repositories/CartItemWriteRepository'
);

const {
  findOwnedCartItemForUpdateQuery,
  updateOwnedCartItemQuantityQuery,
  findOwnedCartItemForDeleteQuery,
  deleteCartItemQuery,
  touchCartAfterWriteQuery
} = require(
  '../queries/cart-item-write.queries'
);

class SqlCartItemWriteRepository
  extends CartItemWriteRepository {
  constructor(
    queryExecutor,
    transactionManager
  ) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlCartItemWriteRepository yêu cầu queryExecutor.'
      );
    }

    if (!transactionManager) {
      throw new TypeError(
        'SqlCartItemWriteRepository yêu cầu transactionManager.'
      );
    }

    this.queryExecutor =
      queryExecutor;

    this.transactionManager =
      transactionManager;
  }

  createOwnershipParameters({
    userId,
    cartItemId
  }) {
    return {
      userId: {
        value:
          userId,

        type:
          sql.BigInt
      },

      cartItemId: {
        value:
          cartItemId,

        type:
          sql.BigInt
      }
    };
  }

  async updateQuantity({
    userId,
    cartItemId,
    quantity
  }) {
    return this.transactionManager.run(
      async transaction => {
        const context = {
          transaction
        };

        const parameters =
          this.createOwnershipParameters({
            userId,
            cartItemId
          });

        const cartItem =
          await this.queryExecutor.first(
            findOwnedCartItemForUpdateQuery,
            parameters,
            context
          );

        if (!cartItem) {
          return {
            status:
              'CART_ITEM_NOT_FOUND'
          };
        }

        const isPurchasable =
          String(
            cartItem.productStatus ||
            ''
          ).toUpperCase() ===
            'ACTIVE' &&

          !Boolean(
            cartItem.isProductDeleted
          ) &&

          !Boolean(
            cartItem.isVariantDeleted
          ) &&

          String(
            cartItem.vendorStatus ||
            ''
          ).toUpperCase() ===
            'APPROVED' &&

          !Boolean(
            cartItem.isVendorDeleted
          );

        if (!isPurchasable) {
          return {
            status:
              'NOT_PURCHASABLE'
          };
        }

        const availableStock =
          Math.max(
            0,
            Number(
              cartItem.availableStock ||
              0
            )
          );

        if (
          quantity >
          availableStock
        ) {
          return {
            status:
              'INSUFFICIENT_STOCK',

            availableStock
          };
        }

        const cartIdParameter = {
          value:
            cartItem.cartId,

          type:
            sql.BigInt
        };

        await this.queryExecutor.execute(
          updateOwnedCartItemQuantityQuery,
          {
            cartId:
              cartIdParameter,

            cartItemId:
              parameters.cartItemId,

            quantity: {
              value:
                quantity,

              type:
                sql.Int
            }
          },
          context
        );

        await this.queryExecutor.execute(
          touchCartAfterWriteQuery,
          {
            cartId:
              cartIdParameter
          },
          context
        );

        return {
          status:
            'SUCCESS',

          cartId:
            cartItem.cartId,

          cartItemId:
            cartItem.cartItemId,

          quantity
        };
      }
    );
  }

  async removeItem({
    userId,
    cartItemId
  }) {
    return this.transactionManager.run(
      async transaction => {
        const context = {
          transaction
        };

        const parameters =
          this.createOwnershipParameters({
            userId,
            cartItemId
          });

        const cartItem =
          await this.queryExecutor.first(
            findOwnedCartItemForDeleteQuery,
            parameters,
            context
          );

        if (!cartItem) {
          return {
            status:
              'CART_ITEM_NOT_FOUND'
          };
        }

        const cartIdParameter = {
          value:
            cartItem.cartId,

          type:
            sql.BigInt
        };

        await this.queryExecutor.execute(
          deleteCartItemQuery,
          {
            cartId:
              cartIdParameter,

            cartItemId:
              parameters.cartItemId
          },
          context
        );

        await this.queryExecutor.execute(
          touchCartAfterWriteQuery,
          {
            cartId:
              cartIdParameter
          },
          context
        );

        return {
          status:
            'SUCCESS',

          cartId:
            cartItem.cartId,

          cartItemId:
            cartItem.cartItemId
        };
      }
    );
  }
}

module.exports =
  SqlCartItemWriteRepository;