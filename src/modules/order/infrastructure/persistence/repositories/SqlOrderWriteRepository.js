const sql = require('mssql');

const {
  randomUUID
} = require('node:crypto');

const OrderWriteRepository = require(
  '../../../domain/repositories/OrderWriteRepository'
);

const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

const ConflictError = require(
  '../../../../../shared/domain/errors/ConflictError'
);

const {
  findOwnedOrderAddressQuery,
  findOrderCartItemsQuery,
  buildFindLockedInventoryByVariantIdsQuery,
  findVoucherByCodeForOrderQuery,
  findVoucherRestrictionsQuery,
  insertOrderQuery,
  insertOrderItemQuery,
  decrementInventoryRowQuery,
  insertInventoryTransactionQuery,
  incrementVariantSoldQuery,
  incrementVoucherUsageQuery,
  markUserVoucherUsedQuery,
  insertPaymentTransactionQuery,
  insertInitialOrderStatusQuery,
  deleteInventoryReservationsForCartQuery,
  deleteCartItemsQuery,
  touchCartQuery
} = require(
  '../queries/order.queries'
);

const SQL_INT_MAX =
  2147483647;

function toPositiveInteger(
  value,
  fieldName
) {
  const numberValue =
    Number(value);

  if (
    !Number.isSafeInteger(
      numberValue
    ) ||
    numberValue <= 0
  ) {
    throw new ValidationError(
      `${fieldName} phải là số nguyên dương.`
    );
  }

  return numberValue;
}

function toNonNegativeInteger(
  value,
  fieldName
) {
  const numberValue =
    Number(value);

  if (
    !Number.isSafeInteger(
      numberValue
    ) ||
    numberValue < 0
  ) {
    throw new ValidationError(
      `${fieldName} phải là số nguyên không âm.`
    );
  }

  return numberValue;
}

function assertSqlIntAmount(
  value,
  fieldName
) {
  const normalized =
    toNonNegativeInteger(
      value,
      fieldName
    );

  if (normalized > SQL_INT_MAX) {
    throw new ValidationError(
      `${fieldName} vượt giới hạn SQL INT.`
    );
  }

  return normalized;
}

function normalizeBoolean(
  value
) {
  return (
    value === true ||
    value === 1 ||
    value === '1'
  );
}

class SqlOrderWriteRepository
  extends OrderWriteRepository {
  constructor(
    queryExecutor,
    transactionManager
  ) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlOrderWriteRepository yêu cầu queryExecutor.'
      );
    }

    if (!transactionManager) {
      throw new TypeError(
        'SqlOrderWriteRepository yêu cầu transactionManager.'
      );
    }

    this.queryExecutor =
      queryExecutor;

    this.transactionManager =
      transactionManager;
  }

  createOrderId() {
    const timestamp =
      new Date()
        .toISOString()
        .replace(/\D/g, '')
        .slice(0, 14);

    const randomPart =
      randomUUID()
        .replace(/-/g, '')
        .slice(0, 12)
        .toUpperCase();

    return `ORD-${timestamp}-${randomPart}`;
  }

  createPaymentReference(
    orderId
  ) {
    return `COD-${orderId}`;
  }

  createUserIdParameter(
    userId
  ) {
    return {
      value:
        userId,

      type:
        sql.BigInt
    };
  }

  createAddressIdParameter(
    addressId
  ) {
    return {
      value:
        addressId,

      type:
        sql.BigInt
    };
  }

  normalizeCartItems(
    rows
  ) {
    if (
      !Array.isArray(rows) ||
      rows.length === 0
    ) {
      throw new ValidationError(
        'Giỏ hàng đang trống.'
      );
    }

    const firstCartId =
      String(rows[0].cartId);

    const items =
      rows.map(row => {
        const cartId =
          String(row.cartId);

        if (cartId !== firstCartId) {
          throw new ConflictError(
            'Dữ liệu giỏ hàng không nhất quán.',
            'CART_DATA_CONFLICT'
          );
        }

        const quantity =
          toPositiveInteger(
            row.quantity,
            'quantity'
          );

        const price =
          assertSqlIntAmount(
            row.price,
            'price'
          );

        if (
          !normalizeBoolean(
            row.isCatalogPurchasable
          )
        ) {
          throw new ConflictError(
            `Sản phẩm "${row.productName}" hiện không thể mua.`,
            'CART_ITEM_NOT_PURCHASABLE'
          );
        }

        const lineTotal =
          price * quantity;

        assertSqlIntAmount(
          lineTotal,
          'lineTotal'
        );

        return {
          cartId,

          cartItemId:
            String(row.cartItemId),

          variantId:
            String(row.variantId),

          productId:
            String(row.productId),

          vendorId:
            String(row.vendorId),

          categoryId:
            String(row.categoryId),

          productName:
            row.productName,

          quantity,

          price,

          lineTotal
        };
      });

    return {
      cartId:
        firstCartId,

      items
    };
  }

  buildInventoryParameters(
    variantIds
  ) {
    const parameterNames = [];

    const parameters = {};

    variantIds.forEach(
      (
        variantId,
        index
      ) => {
        const parameterName =
          `variantId${index}`;

        parameterNames.push(
          parameterName
        );

        parameters[parameterName] = {
          value:
            variantId,

          type:
            sql.VarChar(100)
        };
      }
    );

    return {
      parameterNames,
      parameters
    };
  }

  allocateInventory(
    items,
    inventoryRows
  ) {
    const rowsByVariant =
      new Map();

    for (
      const inventoryRow
      of inventoryRows
    ) {
      const variantId =
        String(
          inventoryRow.variantId
        );

      const physicalStock =
        toNonNegativeInteger(
          inventoryRow.physicalStock,
          'physicalStock'
        );

      const availableStock =
        toNonNegativeInteger(
          inventoryRow.availableStock,
          'availableStock'
        );

      const capacity =
        Math.min(
          physicalStock,
          availableStock
        );

      if (
        !rowsByVariant.has(
          variantId
        )
      ) {
        rowsByVariant.set(
          variantId,
          []
        );
      }

      rowsByVariant
        .get(variantId)
        .push({
          inventoryId:
            String(
              inventoryRow.inventoryId
            ),

          warehouseId:
            toPositiveInteger(
              inventoryRow.warehouseId,
              'warehouseId'
            ),

          variantId,

          remainingCapacity:
            capacity
        });
    }

    const allocations = [];

    for (const item of items) {
      let remainingQuantity =
        item.quantity;

      const inventoryRowsForVariant =
        rowsByVariant.get(
          item.variantId
        ) || [];

      for (
        const inventoryRow
        of inventoryRowsForVariant
      ) {
        if (
          remainingQuantity <= 0
        ) {
          break;
        }

        if (
          inventoryRow
            .remainingCapacity <= 0
        ) {
          continue;
        }

        const allocatedQuantity =
          Math.min(
            remainingQuantity,
            inventoryRow
              .remainingCapacity
          );

        allocations.push({
          inventoryId:
            inventoryRow.inventoryId,

          warehouseId:
            inventoryRow.warehouseId,

          variantId:
            item.variantId,

          quantity:
            allocatedQuantity
        });

        inventoryRow
          .remainingCapacity -=
            allocatedQuantity;

        remainingQuantity -=
          allocatedQuantity;
      }

      if (remainingQuantity > 0) {
        throw new ConflictError(
          `Không đủ tồn kho cho sản phẩm "${item.productName}".`,
          'INSUFFICIENT_STOCK'
        );
      }
    }

    return allocations;
  }

  isItemEligibleForVoucher(
    item,
    restrictions
  ) {
    if (
      !Array.isArray(
        restrictions
      ) ||
      restrictions.length === 0
    ) {
      return true;
    }

    return restrictions.some(
      restriction => {
        const type =
          String(
            restriction
              .restrictionType
          ).toUpperCase();

        const value =
          String(
            restriction
              .restrictionValue
          );

        if (type === 'PRODUCT') {
          return (
            item.productId ===
            value
          );
        }

        if (type === 'CATEGORY') {
          return (
            item.categoryId ===
            value
          );
        }

        if (type === 'VENDOR') {
          return (
            item.vendorId ===
            value
          );
        }

        return false;
      }
    );
  }

  calculateVoucherDiscount({
    voucher,
    restrictions,
    items,
    rawAmount
  }) {
    if (
      !normalizeBoolean(
        voucher.isActive
      ) ||
      !normalizeBoolean(
        voucher.isWithinTimeRange
      ) ||
      !normalizeBoolean(
        voucher.hasAvailableQuantity
      )
    ) {
      throw new ValidationError(
        'Mã giảm giá đã hết hạn hoặc không còn hiệu lực.'
      );
    }

    if (
      voucher.userVoucherId !==
        null &&
      voucher.userVoucherId !==
        undefined &&
      normalizeBoolean(
        voucher.isUserVoucherUsed
      )
    ) {
      throw new ValidationError(
        'Mã giảm giá này đã được sử dụng.'
      );
    }

    const minimumOrderValue =
      assertSqlIntAmount(
        voucher.minOrderValue || 0,
        'minOrderValue'
      );

    if (
      rawAmount <
      minimumOrderValue
    ) {
      throw new ValidationError(
        `Đơn hàng phải đạt tối thiểu ${minimumOrderValue} để dùng mã giảm giá.`
      );
    }

    const eligibleSubtotal =
      items
        .filter(item =>
          this.isItemEligibleForVoucher(
            item,
            restrictions
          )
        )
        .reduce(
          (
            total,
            item
          ) =>
            total +
            item.lineTotal,
          0
        );

    if (eligibleSubtotal <= 0) {
      throw new ValidationError(
        'Mã giảm giá không áp dụng cho sản phẩm trong giỏ hàng.'
      );
    }

    const discountType =
      String(
        voucher.discountType
      )
        .trim()
        .toUpperCase();

    const discountValue =
      toPositiveInteger(
        voucher.discountValue,
        'discountValue'
      );

    let discountAmount;

    if (
      discountType ===
        'PERCENT' ||
      discountType ===
        'PERCENTAGE'
    ) {
      if (discountValue > 100) {
        throw new ValidationError(
          'Phần trăm giảm giá không hợp lệ.'
        );
      }

      discountAmount =
        Math.floor(
          eligibleSubtotal *
          discountValue /
          100
        );
    }
    else if (
      discountType ===
        'FIXED' ||
      discountType ===
        'AMOUNT' ||
      discountType ===
        'FIXED_AMOUNT'
    ) {
      discountAmount =
        Math.min(
          discountValue,
          eligibleSubtotal
        );
    }
    else {
      throw new ValidationError(
        `Loại giảm giá không được hỗ trợ: ${discountType}`
      );
    }

    const maximumDiscount =
      voucher.maxDiscountAmount ===
        null ||
      voucher.maxDiscountAmount ===
        undefined
        ? null
        : assertSqlIntAmount(
            voucher.maxDiscountAmount,
            'maxDiscountAmount'
          );

    if (
      maximumDiscount !== null &&
      maximumDiscount > 0
    ) {
      discountAmount =
        Math.min(
          discountAmount,
          maximumDiscount
        );
    }

    discountAmount =
      Math.min(
        discountAmount,
        rawAmount
      );

    return assertSqlIntAmount(
      discountAmount,
      'discountAmount'
    );
  }

  async resolveVoucher({
    userId,
    voucherCode,
    items,
    rawAmount,
    context
  }) {
    if (!voucherCode) {
      return {
        voucherId: null,
        userVoucherId: null,
        discountAmount: 0
      };
    }

    const voucher =
      await this.queryExecutor.first(
        findVoucherByCodeForOrderQuery,
        {
          userId:
            this.createUserIdParameter(
              userId
            ),

          voucherCode: {
            value:
              voucherCode,

            type:
              sql.VarChar(50)
          }
        },
        context
      );

    if (!voucher) {
      throw new ValidationError(
        'Mã giảm giá không tồn tại.'
      );
    }

    const restrictions =
      await this.queryExecutor.many(
        findVoucherRestrictionsQuery,
        {
          voucherId: {
            value:
              toPositiveInteger(
                voucher.voucherId,
                'voucherId'
              ),

            type:
              sql.Int
          }
        },
        context
      );

    const discountAmount =
      this.calculateVoucherDiscount({
        voucher,
        restrictions,
        items,
        rawAmount
      });

    return {
      voucherId:
        toPositiveInteger(
          voucher.voucherId,
          'voucherId'
        ),

      userVoucherId:
        voucher.userVoucherId ===
          null ||
        voucher.userVoucherId ===
          undefined
          ? null
          : toPositiveInteger(
              voucher.userVoucherId,
              'userVoucherId'
            ),

      discountAmount
    };
  }

  async createOrderFromCart({
    userId,
    addressId,
    paymentMethod,
    voucherCode = null
  }) {
    const normalizedUserId =
      toPositiveInteger(
        userId,
        'userId'
      );

    const normalizedAddressId =
      toPositiveInteger(
        addressId,
        'addressId'
      );

    const normalizedPaymentMethod =
      String(
        paymentMethod || ''
      )
        .trim()
        .toUpperCase();

    if (
      normalizedPaymentMethod !==
      'COD'
    ) {
      throw new ValidationError(
        'Hiện tại chỉ hỗ trợ thanh toán COD.'
      );
    }

    return this.transactionManager.run(
      async transaction => {
        const context = {
          transaction
        };

        const userIdParameter =
          this.createUserIdParameter(
            normalizedUserId
          );

        const address =
          await this.queryExecutor.first(
            findOwnedOrderAddressQuery,
            {
              userId:
                userIdParameter,

              addressId:
                this.createAddressIdParameter(
                  normalizedAddressId
                )
            },
            context
          );

        if (!address) {
          throw new ValidationError(
            'Địa chỉ giao hàng không tồn tại hoặc không thuộc tài khoản.'
          );
        }

        const cartRows =
          await this.queryExecutor.many(
            findOrderCartItemsQuery,
            {
              userId:
                userIdParameter
            },
            context
          );

        const {
          cartId,
          items
        } =
          this.normalizeCartItems(
            cartRows
          );

        const uniqueVariantIds = [
          ...new Set(
            items.map(
              item =>
                item.variantId
            )
          )
        ];

        const {
          parameterNames,
          parameters:
            inventoryParameters
        } =
          this.buildInventoryParameters(
            uniqueVariantIds
          );

        const inventoryQuery =
          buildFindLockedInventoryByVariantIdsQuery(
            parameterNames
          );

        const inventoryRows =
          await this.queryExecutor.many(
            inventoryQuery,
            inventoryParameters,
            context
          );

        const allocations =
          this.allocateInventory(
            items,
            inventoryRows
          );

        const rawAmount =
          assertSqlIntAmount(
            items.reduce(
              (
                total,
                item
              ) =>
                total +
                item.lineTotal,
              0
            ),
            'rawAmount'
          );

        const voucherResult =
          await this.resolveVoucher({
            userId:
              normalizedUserId,

            voucherCode,

            items,

            rawAmount,

            context
          });

        const shippingFee = 0;

        const totalAmount =
          assertSqlIntAmount(
            rawAmount -
            voucherResult
              .discountAmount +
            shippingFee,
            'totalAmount'
          );

        const orderId =
          this.createOrderId();

        const paymentReference =
          this.createPaymentReference(
            orderId
          );

        const createdOrder =
          await this.queryExecutor.first(
            insertOrderQuery,
            {
              orderId: {
                value:
                  orderId,

                type:
                  sql.VarChar(50)
              },

              userId:
                userIdParameter,

              addressId:
                this.createAddressIdParameter(
                  normalizedAddressId
                ),

              voucherId: {
                value:
                  voucherResult
                    .voucherId,

                type:
                  sql.Int
              },

              shippingFee: {
                value:
                  shippingFee,

                type:
                  sql.Int
              },

              rawAmount: {
                value:
                  rawAmount,

                type:
                  sql.Int
              },

              discountAmount: {
                value:
                  voucherResult
                    .discountAmount,

                type:
                  sql.Int
              },

              totalAmount: {
                value:
                  totalAmount,

                type:
                  sql.Int
              }
            },
            context
          );

        if (!createdOrder) {
          throw new Error(
            'Không thể đọc đơn hàng vừa tạo.'
          );
        }

        const createdItems = [];

        for (const item of items) {
          const createdItem =
            await this.queryExecutor.first(
              insertOrderItemQuery,
              {
                orderId: {
                  value:
                    orderId,

                  type:
                    sql.VarChar(50)
                },

                variantId: {
                  value:
                    item.variantId,

                  type:
                    sql.VarChar(100)
                },

                quantity: {
                  value:
                    item.quantity,

                  type:
                    sql.Int
                },

                priceAtPurchase: {
                  value:
                    item.price,

                  type:
                    sql.Int
                }
              },
              context
            );

          if (!createdItem) {
            throw new Error(
              `Không thể tạo order item cho variant ${item.variantId}.`
            );
          }

          createdItems.push({
            ...createdItem,

            productName:
              item.productName,

            lineTotal:
              item.lineTotal
          });
        }

        for (
          const allocation
          of allocations
        ) {
          const updatedInventory =
            await this.queryExecutor.first(
              decrementInventoryRowQuery,
              {
                inventoryId: {
                  value:
                    allocation
                      .inventoryId,

                  type:
                    sql.BigInt
                },

                quantity: {
                  value:
                    allocation
                      .quantity,

                  type:
                    sql.Int
                }
              },
              context
            );

          if (!updatedInventory) {
            throw new ConflictError(
              `Tồn kho của variant ${allocation.variantId} vừa thay đổi.`,
              'INVENTORY_CHANGED'
            );
          }

          await this.queryExecutor.execute(
            insertInventoryTransactionQuery,
            {
              warehouseId: {
                value:
                  allocation
                    .warehouseId,

                type:
                  sql.Int
              },

              variantId: {
                value:
                  allocation
                    .variantId,

                type:
                  sql.VarChar(100)
              },

              quantity: {
                value:
                  allocation
                    .quantity,

                type:
                  sql.Int
              },

              orderId: {
                value:
                  orderId,

                type:
                  sql.VarChar(100)
              }
            },
            context
          );
        }

        for (const item of items) {
          await this.queryExecutor.execute(
            incrementVariantSoldQuery,
            {
              variantId: {
                value:
                  item.variantId,

                type:
                  sql.VarChar(100)
              },

              quantity: {
                value:
                  item.quantity,

                type:
                  sql.Int
              }
            },
            context
          );
        }

        if (
          voucherResult.voucherId !==
          null
        ) {
          const updatedVoucher =
            await this.queryExecutor.first(
              incrementVoucherUsageQuery,
              {
                voucherId: {
                  value:
                    voucherResult
                      .voucherId,

                  type:
                    sql.Int
                }
              },
              context
            );

          if (!updatedVoucher) {
            throw new ConflictError(
              'Mã giảm giá vừa hết lượt sử dụng.',
              'VOUCHER_USAGE_CONFLICT'
            );
          }

          if (
            voucherResult
              .userVoucherId !==
            null
          ) {
            const updatedUserVoucher =
              await this.queryExecutor.first(
                markUserVoucherUsedQuery,
                {
                  userVoucherId: {
                    value:
                      voucherResult
                        .userVoucherId,

                    type:
                      sql.BigInt
                  },

                  userId:
                    userIdParameter
                },
                context
              );

            if (!updatedUserVoucher) {
              throw new ConflictError(
                'Mã giảm giá của người dùng vừa thay đổi.',
                'USER_VOUCHER_CONFLICT'
              );
            }
          }
        }

        const payment =
          await this.queryExecutor.first(
            insertPaymentTransactionQuery,
            {
              orderId: {
                value:
                  orderId,

                type:
                  sql.VarChar(50)
              },

              paymentReference: {
                value:
                  paymentReference,

                type:
                  sql.VarChar(255)
              },

              amount: {
                value:
                  totalAmount,

                type:
                  sql.Int
              }
            },
            context
          );

        if (!payment) {
          throw new Error(
            'Không thể tạo giao dịch COD.'
          );
        }

        await this.queryExecutor.execute(
          insertInitialOrderStatusQuery,
          {
            orderId: {
              value:
                orderId,

              type:
                sql.VarChar(50)
            },

            userId:
              userIdParameter
          },
          context
        );

        await this.queryExecutor.execute(
          deleteInventoryReservationsForCartQuery,
          {
            cartId: {
              value:
                cartId,

              type:
                sql.BigInt
            }
          },
          context
        );

        const deletedCartItems =
          await this.queryExecutor.many(
            deleteCartItemsQuery,
            {
              cartId: {
                value:
                  cartId,

                type:
                  sql.BigInt
              }
            },
            context
          );

        if (
          deletedCartItems.length !==
          cartRows.length
        ) {
          throw new ConflictError(
            'Giỏ hàng đã thay đổi trong lúc tạo đơn.',
            'CART_CHANGED'
          );
        }

        await this.queryExecutor.execute(
          touchCartQuery,
          {
            cartId: {
              value:
                cartId,

              type:
                sql.BigInt
            }
          },
          context
        );

        return {
          orderId,

          userId:
            String(
              normalizedUserId
            ),

          address: {
            id:
              String(
                address.addressId
              ),

            recipientName:
              address.recipientName,

            phoneNumber:
              address.phoneNumber,

            addressDetail:
              address.addressDetail,

            city:
              address.city
          },

          paymentMethod:
            normalizedPaymentMethod,

          orderStatus:
            createdOrder.orderStatus ||
            'PENDING',

          paymentStatus:
            createdOrder.paymentStatus ||
            'UNPAID',

          amounts: {
            rawAmount,

            shippingFee,

            discountAmount:
              voucherResult
                .discountAmount,

            totalAmount
          },

          itemCount:
            createdItems.length,

          totalQuantity:
            items.reduce(
              (
                total,
                item
              ) =>
                total +
                item.quantity,
              0
            ),

          items:
            createdItems,

          payment,

          createdAt:
            createdOrder.createdAt
        };
      }
    );
  }
}

module.exports =
  SqlOrderWriteRepository;