const sql = require('mssql');

const CartRepository = require(
  '../../../domain/repositories/CartRepository'
);

const {
  findCurrentCartHeaderQuery,
  findCurrentCartItemsQuery,
  findUserForCartWriteQuery,
  findVariantForCartWriteQuery,
  findCartByUserIdForUpdateQuery,
  createCartQuery,
  findCartItemForUpdateQuery,
  createCartItemQuery,
  updateCartItemQuantityQuery,
  touchCartQuery
} = require(
  '../queries/cart.queries'
);

const SQL_INT_MAX =
  2147483647;

class SqlCartRepository
  extends CartRepository {
  constructor(
    queryExecutor,
    transactionManager
  ) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlCartRepository yêu cầu queryExecutor.'
      );
    }

    if (!transactionManager) {
      throw new TypeError(
        'SqlCartRepository yêu cầu transactionManager.'
      );
    }

    this.queryExecutor =
      queryExecutor;

    this.transactionManager =
      transactionManager;
  }

  createUserIdParameter(userId) {
    return {
      value:
        userId,

      type:
        sql.BigInt
    };
  }

  createVariantIdParameter(
    variantId
  ) {
    return {
      value:
        variantId,

      type:
        sql.VarChar(100)
    };
  }

  createCartIdParameter(cartId) {
    return {
      value:
        cartId,

      type:
        sql.BigInt
    };
  }

  createCartItemIdParameter(
    cartItemId
  ) {
    return {
      value:
        cartItemId,

      type:
        sql.BigInt
    };
  }

  createQuantityParameter(
    quantity
  ) {
    return {
      value:
        quantity,

      type:
        sql.Int
    };
  }

  async findCurrentByUserId(userId) {
    const parameters = {
      userId:
        this.createUserIdParameter(
          userId
        )
    };

    const cartHeader =
      await this.queryExecutor.first(
        findCurrentCartHeaderQuery,
        parameters
      );

    if (!cartHeader) {
      return null;
    }

    let items = [];

    if (cartHeader.cartId) {
      items =
        await this.queryExecutor.many(
          findCurrentCartItemsQuery,
          parameters
        );
    }

    return {
      cart: {
        id:
          cartHeader.cartId ??
          null,

        userId:
          cartHeader.userId,

        createdAt:
          cartHeader.createdAt ??
          null,

        updatedAt:
          cartHeader.updatedAt ??
          null
      },

      items
    };
  }

  async addItem({
    userId,
    variantId,
    quantity
  }) {
    const transactionResult =
      await this.transactionManager
        .run(
          async transaction => {
            const context = {
              transaction
            };

            const userIdParameter =
              this.createUserIdParameter(
                userId
              );

            const variantIdParameter =
              this.createVariantIdParameter(
                variantId
              );

            const user =
              await this.queryExecutor.first(
                findUserForCartWriteQuery,
                {
                  userId:
                    userIdParameter
                },
                context
              );

            if (!user) {
              return {
                status:
                  'USER_NOT_FOUND'
              };
            }

            const variant =
              await this.queryExecutor.first(
                findVariantForCartWriteQuery,
                {
                  variantId:
                    variantIdParameter
                },
                context
              );

            if (!variant) {
              return {
                status:
                  'VARIANT_NOT_FOUND'
              };
            }

            const isPurchasable =
              String(
                variant.productStatus ||
                ''
              ).toUpperCase() ===
                'ACTIVE' &&

              !Boolean(
                variant.isProductDeleted
              ) &&

              !Boolean(
                variant.isVariantDeleted
              ) &&

              String(
                variant.vendorStatus ||
                ''
              ).toUpperCase() ===
                'APPROVED' &&

              !Boolean(
                variant.isVendorDeleted
              );

            if (!isPurchasable) {
              return {
                status:
                  'NOT_PURCHASABLE'
              };
            }

            let cart =
              await this.queryExecutor.first(
                findCartByUserIdForUpdateQuery,
                {
                  userId:
                    userIdParameter
                },
                context
              );

            if (!cart) {
              cart =
                await this.queryExecutor.first(
                  createCartQuery,
                  {
                    userId:
                      userIdParameter
                  },
                  context
                );
            }

            const cartId =
              String(cart.cartId);

            const cartIdParameter =
              this.createCartIdParameter(
                cartId
              );

            const currentItem =
              await this.queryExecutor.first(
                findCartItemForUpdateQuery,
                {
                  cartId:
                    cartIdParameter,

                  variantId:
                    variantIdParameter
                },
                context
              );

            const currentQuantity =
              Number(
                currentItem?.quantity ||
                0
              );

            const nextQuantity =
              currentQuantity +
              quantity;

            if (
              !Number.isSafeInteger(
                nextQuantity
              ) ||
              nextQuantity >
                SQL_INT_MAX
            ) {
              return {
                status:
                  'QUANTITY_LIMIT_EXCEEDED'
              };
            }

            const availableStock =
              Math.max(
                0,
                Number(
                  variant.availableStock ||
                  0
                )
              );

            if (
              nextQuantity >
              availableStock
            ) {
              return {
                status:
                  'INSUFFICIENT_STOCK',

                availableStock,

                requestedQuantity:
                  nextQuantity
              };
            }

            let created = false;

            if (currentItem) {
              await this.queryExecutor.first(
                updateCartItemQuantityQuery,
                {
                  cartItemId:
                    this.createCartItemIdParameter(
                      currentItem.cartItemId
                    ),

                  quantity:
                    this.createQuantityParameter(
                      nextQuantity
                    )
                },
                context
              );
            }
            else {
              created = true;

              await this.queryExecutor.first(
                createCartItemQuery,
                {
                  cartId:
                    cartIdParameter,

                  variantId:
                    variantIdParameter,

                  quantity:
                    this.createQuantityParameter(
                      nextQuantity
                    )
                },
                context
              );
            }

            await this.queryExecutor.execute(
              touchCartQuery,
              {
                cartId:
                  cartIdParameter
              },
              context
            );

            return {
              status:
                'SUCCESS',

              created
            };
          }
        );

    if (
      transactionResult.status !==
      'SUCCESS'
    ) {
      return transactionResult;
    }

    const cart =
      await this.findCurrentByUserId(
        userId
      );

    return {
      ...transactionResult,
      cart
    };
  }
}

module.exports =
  SqlCartRepository;