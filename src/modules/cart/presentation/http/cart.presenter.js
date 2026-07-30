function toInteger(value) {
  const parsed =
    Number(value);

  if (
    !Number.isFinite(parsed)
  ) {
    return 0;
  }

  return Math.trunc(parsed);
}

function toMoney(value) {
  const parsed =
    Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : 0;
}

function toIsoDateTime(value) {
  if (!value) {
    return null;
  }

  const parsed =
    new Date(value);

  if (
    Number.isNaN(
      parsed.getTime()
    )
  ) {
    return null;
  }

  return parsed.toISOString();
}

function presentCurrentCart(result) {
  const cart =
    result?.cart ?? {};

  const sourceItems =
    Array.isArray(result?.items)
      ? result.items
      : [];

  const items =
    sourceItems.map(
      (item) => {
        const quantity =
          Math.max(
            0,
            toInteger(
              item.quantity
            )
          );

        const price =
          Math.max(
            0,
            toMoney(
              item.price
            )
          );

        const originalPrice =
          item.originalPrice ===
            null ||
          item.originalPrice ===
            undefined
            ? null
            : Math.max(
                0,
                toMoney(
                  item.originalPrice
                )
              );

        const availableStock =
          Math.max(
            0,
            toInteger(
              item.availableStock
            )
          );

        const lineTotal =
          Math.max(
            0,
            toMoney(
              item.lineTotal
            )
          );

        return {
          id:
            String(item.id),

          quantity,

          price,

          originalPrice,

          lineTotal,

          updatedAt:
            toIsoDateTime(
              item.updatedAt
            ),

          product: {
            id:
              String(
                item.productId
              ),

            name:
              item.productName,

            imageUrl:
              item.imageUrl ||
              null,

            status:
              item.productStatus ||
              null,

            isDeleted:
              Boolean(
                item.isProductDeleted
              )
          },

          variant: {
            id:
              String(
                item.variantId
              ),

            label:
              item.variantLabel ||
              null,

            sku:
              item.sku ||
              null,

            isDeleted:
              Boolean(
                item.isVariantDeleted
              )
          },

          vendor: {
            id:
              String(
                item.vendorId
              ),

            name:
              item.vendorName,

            status:
              item.vendorStatus ||
              null,

            isDeleted:
              Boolean(
                item.isVendorDeleted
              )
          },

          availability: {
            availableStock,

            hasEnoughStock:
              availableStock >=
              quantity,

            isPurchasable:
              Boolean(
                item.isPurchasable
              )
          }
        };
      }
    );

  const totalQuantity =
    items.reduce(
      (
        total,
        item
      ) =>
        total +
        item.quantity,
      0
    );

  const subtotal =
    items.reduce(
      (
        total,
        item
      ) =>
        total +
        item.lineTotal,
      0
    );

  const unavailableItemCount =
    items.filter(
      (item) =>
        !item.availability
          .isPurchasable
    ).length;

  return {
    id:
      cart.id
        ? String(cart.id)
        : null,

    userId:
      String(cart.userId),

    currency:
      'VND',

    createdAt:
      toIsoDateTime(
        cart.createdAt
      ),

    updatedAt:
      toIsoDateTime(
        cart.updatedAt
      ),

    items,

    summary: {
      itemCount:
        items.length,

      totalQuantity,

      subtotal,

      unavailableItemCount
    }
  };
}

module.exports = {
  presentCurrentCart
};