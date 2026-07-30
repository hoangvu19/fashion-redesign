function toNumber(
  value,
  fallback = 0
) {
  const normalized =
    Number(value);

  return Number.isFinite(
    normalized
  )
    ? normalized
    : fallback;
}

function toStringOrNull(
  value
) {
  if (
    value === undefined ||
    value === null
  ) {
    return null;
  }

  return String(value);
}

function toIsoDateTime(
  value
) {
  if (!value) {
    return null;
  }

  const date =
    value instanceof Date
      ? value
      : new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return null;
  }

  return date.toISOString();
}

function presentOrderAddress(
  address
) {
  if (!address) {
    return null;
  }

  return {
    id:
      toStringOrNull(
        address.id
      ),

    recipientName:
      address.recipientName ||
      null,

    phoneNumber:
      address.phoneNumber ||
      null,

    addressDetail:
      address.addressDetail ||
      null,

    city:
      address.city ||
      null
  };
}

function presentOrderItem(
  item
) {
  return {
    id:
      toStringOrNull(
        item.orderItemId ||
        item.id
      ),

    orderId:
      toStringOrNull(
        item.orderId
      ),

    variantId:
      toStringOrNull(
        item.variantId
      ),

    productName:
      item.productName ||
      null,

    quantity:
      toNumber(
        item.quantity
      ),

    price:
      toNumber(
        item.priceAtPurchase ??
        item.price
      ),

    lineTotal:
      toNumber(
        item.lineTotal
      )
  };
}

function presentPayment(
  payment
) {
  if (!payment) {
    return null;
  }

  return {
    id:
      toStringOrNull(
        payment.paymentId ||
        payment.id
      ),

    orderId:
      toStringOrNull(
        payment.orderId
      ),

    gateway:
      payment.gatewayName ||
      null,

    referenceCode:
      payment.referenceCode ||
      null,

    amount:
      toNumber(
        payment.amount
      ),

    status:
      payment.paymentStatus ||
      payment.status ||
      null,

    createdAt:
      toIsoDateTime(
        payment.createdAt
      )
  };
}

function presentCreatedOrder(
  order
) {
  if (!order) {
    throw new TypeError(
      'presentCreatedOrder yêu cầu order.'
    );
  }

  const amounts =
    order.amounts || {};

  const items =
    Array.isArray(order.items)
      ? order.items.map(
          presentOrderItem
        )
      : [];

  return {
    id:
      toStringOrNull(
        order.orderId ||
        order.id
      ),

    userId:
      toStringOrNull(
        order.userId
      ),

    status:
      order.orderStatus ||
      'PENDING',

    paymentStatus:
      order.paymentStatus ||
      'UNPAID',

    paymentMethod:
      order.paymentMethod ||
      'COD',

    address:
      presentOrderAddress(
        order.address
      ),

    amounts: {
      currency:
        'VND',

      subtotal:
        toNumber(
          amounts.rawAmount
        ),

      shippingFee:
        toNumber(
          amounts.shippingFee
        ),

      discount:
        toNumber(
          amounts.discountAmount
        ),

      total:
        toNumber(
          amounts.totalAmount
        )
    },

    summary: {
      itemCount:
        toNumber(
          order.itemCount,
          items.length
        ),

      totalQuantity:
        toNumber(
          order.totalQuantity
        )
    },

    items,

    payment:
      presentPayment(
        order.payment
      ),

    createdAt:
      toIsoDateTime(
        order.createdAt
      )
  };
}

function presentOrderSummary(order) {
  return {
    id: toStringOrNull(order.orderId),
    status: order.orderStatus || null,
    paymentStatus: order.paymentStatus || null,
    amounts: {
      currency: 'VND',
      subtotal: toNumber(order.rawAmount),
      shippingFee: toNumber(order.shippingFee),
      discount: toNumber(order.discountAmount),
      total: toNumber(order.totalAmount)
    },
    summary: {
      itemCount: toNumber(order.itemCount),
      totalQuantity: toNumber(order.totalQuantity)
    },
    firstProduct: {
      name: order.firstProductName || null,
      imageUrl: order.firstImageUrl || null
    },
    createdAt: toIsoDateTime(order.createdAt)
  };
}

function presentOrderList(result) {
  return {
    items: result.items.map(presentOrderSummary),
    pagination: result.pagination
  };
}

function presentOrderDetail(order) {
  return {
    ...presentOrderSummary({
      ...order,
      itemCount: order.items.length,
      totalQuantity: order.items.reduce(
        (total, item) => total + toNumber(item.quantity),
        0
      )
    }),
    address: presentOrderAddress({
      id: order.addressId,
      recipientName: order.recipientName,
      phoneNumber: order.phoneNumber,
      addressDetail: order.addressDetail,
      city: order.city
    }),
    items: order.items.map(item => ({
      ...presentOrderItem(item),
      productId: toStringOrNull(item.productId),
      variantLabel: item.variantLabel || null,
      imageUrl: item.imageUrl || null,
      isReviewed: Boolean(item.isReviewed)
    })),
    history: order.history.map(item => ({
      previousStatus: item.previousStatus || null,
      nextStatus: item.nextStatus || null,
      comment: item.comment || null,
      createdAt: toIsoDateTime(item.createdAt)
    }))
  };
}

module.exports = {
  presentCreatedOrder,
  presentOrderList,
  presentOrderDetail
};
