import {
  apiRequest
} from './apiClient';

export type CheckoutAddress = {
  id: string;
  recipientName: string;
  phoneNumber: string;
  addressDetail: string;
  city: string;
  isDefault: boolean;
};

export type CheckoutIssue = {
  code: string;
  message: string;
};

export type CheckoutItem = {
  id: string;
  cartId: string;
  productId: string;
  productName: string;
  imageUrl: string | null;
  variantId: string;
  variantLabel: string;
  sku: string;
  vendor: {
    id: string;
    name: string;
  };
  quantity: number;
  price: number;
  originalPrice: number | null;
  availableStock: number;
  lineTotal: number;
  isCatalogPurchasable: boolean;
  hasEnoughStock: boolean;
  isPurchasable: boolean;
  issues: CheckoutIssue[];
};

export type CheckoutSummary = {
  userId: string;
  address: CheckoutAddress | null;
  items: CheckoutItem[];
  summary: {
    itemCount: number;
    totalQuantity: number;
    unavailableItemCount: number;
    subtotal: number;
    shippingFee: number;
    discount: number;
    total: number;
  };
  issues: CheckoutIssue[];
  canCheckout: boolean;
};

export type CreatedOrder = {
  id: string;
  userId: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  address: Omit<
    CheckoutAddress,
    'isDefault'
  > | null;
  amounts: {
    currency: 'VND';
    subtotal: number;
    shippingFee: number;
    discount: number;
    total: number;
  };
  summary: {
    itemCount: number;
    totalQuantity: number;
  };
  items: Array<{
    id: string | null;
    orderId: string | null;
    variantId: string | null;
    productName: string | null;
    quantity: number;
    price: number;
    lineTotal: number;
  }>;
  createdAt: string | null;
};

type CheckoutSummaryResponse = {
  success: true;
  data: CheckoutSummary;
};

type CreatedOrderResponse = {
  success: true;
  data: CreatedOrder;
};

export async function getCheckoutSummary():
Promise<CheckoutSummary> {
  const response =
    await apiRequest<CheckoutSummaryResponse>(
      '/checkout/summary'
    );

  return response.data;
}

export async function createOrder({
  addressId,
  voucherCode
}: {
  addressId: string;
  voucherCode?: string | null;
}): Promise<CreatedOrder> {
  const response =
    await apiRequest<CreatedOrderResponse>(
      '/orders',
      {
        method:
          'POST',

        body:
          JSON.stringify({
            addressId,
            paymentMethod:
              'COD',
            voucherCode:
              voucherCode?.trim() ||
              null
          })
      }
    );

  return response.data;
}
