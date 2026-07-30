class GetCheckoutSummaryHandler {
  constructor(
    checkoutReadRepository
  ) {
    if (!checkoutReadRepository) {
      throw new TypeError(
        'GetCheckoutSummaryHandler yêu cầu checkoutReadRepository.'
      );
    }

    const requiredMethods = [
      'findCartItemsByUserId',
      'findDefaultAddressByUserId',
      'findInventoryByVariantIds'
    ];

    for (
      const methodName
      of requiredMethods
    ) {
      if (
        typeof checkoutReadRepository[
          methodName
        ] !== 'function'
      ) {
        throw new TypeError(
          `checkoutReadRepository thiếu method ${methodName}().`
        );
      }
    }

    this.checkoutReadRepository =
      checkoutReadRepository;
  }

  toBoolean(value) {
    return (
      value === true ||
      value === 1 ||
      value === '1'
    );
  }

  toSafeInteger(
    value,
    fieldName,
    minimum = 0
  ) {
    const parsedValue =
      Number(value);

    if (
      !Number.isSafeInteger(
        parsedValue
      ) ||
      parsedValue < minimum
    ) {
      throw new Error(
        `Dữ liệu ${fieldName} không hợp lệ.`
      );
    }

    return parsedValue;
  }

  normalizeAddress(address) {
    if (!address) {
      return null;
    }

    return {
      id:
        String(address.id),

      userId:
        String(address.userId),

      recipientName:
        address.recipientName,

      phoneNumber:
        address.phoneNumber,

      addressDetail:
        address.addressDetail,

      city:
        address.city,

      isDefault:
        this.toBoolean(
          address.isDefault
        )
    };
  }

  createInventoryMap(
    inventoryRows
  ) {
    if (!Array.isArray(inventoryRows)) {
      throw new TypeError(
        'Inventory result phải là một mảng.'
      );
    }

    const inventoryMap =
      new Map();

    for (
      const inventoryRow
      of inventoryRows
    ) {
      if (
        !inventoryRow ||
        inventoryRow.variantId ===
          undefined ||
        inventoryRow.variantId ===
          null
      ) {
        continue;
      }

      const variantId =
        String(
          inventoryRow.variantId
        );

      const availableStock =
        this.toSafeInteger(
          inventoryRow.availableStock ??
            0,
          `availableStock của ${variantId}`,
          0
        );

      inventoryMap.set(
        variantId,
        availableStock
      );
    }

    return inventoryMap;
  }

  normalizeCartItem(
    cartItem,
    inventoryMap
  ) {
    const variantId =
      String(cartItem.variantId);

    const quantity =
      this.toSafeInteger(
        cartItem.quantity,
        `quantity của ${variantId}`,
        1
      );

    const price =
      this.toSafeInteger(
        cartItem.price,
        `price của ${variantId}`,
        0
      );

    const originalPrice =
      cartItem.originalPrice ===
        null ||
      cartItem.originalPrice ===
        undefined
        ? null
        : this.toSafeInteger(
            cartItem.originalPrice,
            `originalPrice của ${variantId}`,
            0
          );

    const availableStock =
      inventoryMap.get(
        variantId
      ) ?? 0;

    const lineTotal =
      quantity * price;

    if (
      !Number.isSafeInteger(
        lineTotal
      )
    ) {
      throw new Error(
        `lineTotal của ${variantId} vượt giới hạn an toàn.`
      );
    }

    const isCatalogPurchasable =
      this.toBoolean(
        cartItem.isCatalogPurchasable
      );

    const hasEnoughStock =
      availableStock >= quantity;

    const itemIssues = [];

    if (!isCatalogPurchasable) {
      itemIssues.push({
        code:
          'ITEM_NOT_AVAILABLE',

        message:
          'Sản phẩm hiện không còn được phép bán.'
      });
    }

    if (!hasEnoughStock) {
      itemIssues.push({
        code:
          'INSUFFICIENT_STOCK',

        message:
          `Chỉ còn ${availableStock} sản phẩm trong kho.`
      });
    }

    return {
      id:
        String(
          cartItem.cartItemId
        ),

      cartId:
        String(cartItem.cartId),

      productId:
        String(
          cartItem.productId
        ),

      productName:
        cartItem.productName,

      imageUrl:
        cartItem.imageUrl ??
        null,

      variantId,

      variantLabel:
        cartItem.variantLabel,

      sku:
        cartItem.sku,

      vendor: {
        id:
          String(
            cartItem.vendorId
          ),

        name:
          cartItem.vendorName
      },

      quantity,
      price,
      originalPrice,
      availableStock,
      lineTotal,
      isCatalogPurchasable,
      hasEnoughStock,

      isPurchasable:
        isCatalogPurchasable &&
        hasEnoughStock,

      issues:
        itemIssues
    };
  }

  addSafeIntegers(
    currentValue,
    addedValue,
    fieldName
  ) {
    const result =
      currentValue +
      addedValue;

    if (
      !Number.isSafeInteger(
        result
      )
    ) {
      throw new Error(
        `${fieldName} vượt giới hạn số nguyên an toàn.`
      );
    }

    return result;
  }

  async handle(query) {
    if (
      !query ||
      !Number.isSafeInteger(
        query.userId
      ) ||
      query.userId <= 0
    ) {
      throw new TypeError(
        'GetCheckoutSummaryHandler nhận query không hợp lệ.'
      );
    }

    const [
      cartItems,
      defaultAddress
    ] =
      await Promise.all([
        this.checkoutReadRepository
          .findCartItemsByUserId(
            query.userId
          ),

        this.checkoutReadRepository
          .findDefaultAddressByUserId(
            query.userId
          )
      ]);

    if (!Array.isArray(cartItems)) {
      throw new TypeError(
        'Cart Items result phải là một mảng.'
      );
    }

    const variantIds =
      cartItems
        .filter(
          cartItem =>
            cartItem &&
            cartItem.variantId !==
              undefined &&
            cartItem.variantId !==
              null
        )
        .map(
          cartItem =>
            String(
              cartItem.variantId
            )
        );

    const inventoryRows =
      variantIds.length > 0
        ? await this.checkoutReadRepository
            .findInventoryByVariantIds(
              variantIds
            )
        : [];

    const inventoryMap =
      this.createInventoryMap(
        inventoryRows
      );

    const items =
      cartItems.map(
        cartItem =>
          this.normalizeCartItem(
            cartItem,
            inventoryMap
          )
      );

    let subtotal = 0;
    let totalQuantity = 0;

    for (const item of items) {
      subtotal =
        this.addSafeIntegers(
          subtotal,
          item.lineTotal,
          'subtotal'
        );

      totalQuantity =
        this.addSafeIntegers(
          totalQuantity,
          item.quantity,
          'totalQuantity'
        );
    }

    const address =
      this.normalizeAddress(
        defaultAddress
      );

    const unavailableItemCount =
      items.filter(
        item =>
          !item.isPurchasable
      ).length;

    const issues = [];

    if (items.length === 0) {
      issues.push({
        code:
          'EMPTY_CART',

        message:
          'Giỏ hàng đang trống.'
      });
    }

    if (!address) {
      issues.push({
        code:
          'DEFAULT_ADDRESS_REQUIRED',

        message:
          'Bạn chưa có địa chỉ giao hàng mặc định.'
      });
    }

    if (
      unavailableItemCount > 0
    ) {
      issues.push({
        code:
          'CART_ITEMS_NOT_PURCHASABLE',

        message:
          `Có ${unavailableItemCount} sản phẩm chưa đủ điều kiện thanh toán.`
      });
    }

    const shippingFee = 0;
    const discount = 0;

    const total =
      this.addSafeIntegers(
        subtotal,
        shippingFee - discount,
        'total'
      );

    return {
      userId:
        String(query.userId),

      address,
      items,

      summary: {
        itemCount:
          items.length,

        totalQuantity,
        unavailableItemCount,
        subtotal,
        shippingFee,
        discount,
        total
      },

      issues,

      canCheckout:
        issues.length === 0
    };
  }
}

module.exports =
  GetCheckoutSummaryHandler;