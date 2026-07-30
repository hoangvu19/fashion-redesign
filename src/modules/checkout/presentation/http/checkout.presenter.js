function presentAddress(address) {
  if (!address) {
    return null;
  }

  return {
    id:
      String(address.id),

    recipientName:
      address.recipientName,

    phoneNumber:
      address.phoneNumber,

    addressDetail:
      address.addressDetail,

    city:
      address.city,

    isDefault:
      Boolean(address.isDefault)
  };
}

function presentCheckoutItem(item) {
  return {
    id:
      String(item.id),

    cartId:
      String(item.cartId),

    productId:
      String(item.productId),

    productName:
      item.productName,

    imageUrl:
      item.imageUrl ?? null,

    variantId:
      String(item.variantId),

    variantLabel:
      item.variantLabel,

    sku:
      item.sku,

    vendor: {
      id:
        String(item.vendor.id),

      name:
        item.vendor.name
    },

    quantity:
      Number(item.quantity),

    price:
      Number(item.price),

    originalPrice:
      item.originalPrice === null ||
      item.originalPrice === undefined
        ? null
        : Number(item.originalPrice),

    availableStock:
      Number(item.availableStock),

    lineTotal:
      Number(item.lineTotal),

    isCatalogPurchasable:
      Boolean(
        item.isCatalogPurchasable
      ),

    hasEnoughStock:
      Boolean(
        item.hasEnoughStock
      ),

    isPurchasable:
      Boolean(
        item.isPurchasable
      ),

    issues:
      Array.isArray(item.issues)
        ? item.issues.map(
            issue => ({
              code:
                issue.code,

              message:
                issue.message
            })
          )
        : []
  };
}

function presentCheckoutSummary(result) {
  if (
    !result ||
    typeof result !== 'object'
  ) {
    throw new TypeError(
      'Checkout result không hợp lệ.'
    );
  }

  const summary =
    result.summary || {};

  return {
    userId:
      String(result.userId),

    address:
      presentAddress(
        result.address
      ),

    items:
      Array.isArray(result.items)
        ? result.items.map(
            presentCheckoutItem
          )
        : [],

    summary: {
      itemCount:
        Number(
          summary.itemCount || 0
        ),

      totalQuantity:
        Number(
          summary.totalQuantity || 0
        ),

      unavailableItemCount:
        Number(
          summary.unavailableItemCount ||
          0
        ),

      subtotal:
        Number(
          summary.subtotal || 0
        ),

      shippingFee:
        Number(
          summary.shippingFee || 0
        ),

      discount:
        Number(
          summary.discount || 0
        ),

      total:
        Number(
          summary.total || 0
        )
    },

    issues:
      Array.isArray(result.issues)
        ? result.issues.map(
            issue => ({
              code:
                issue.code,

              message:
                issue.message
            })
          )
        : [],

    canCheckout:
      Boolean(result.canCheckout)
  };
}

module.exports = {
  presentCheckoutSummary
};