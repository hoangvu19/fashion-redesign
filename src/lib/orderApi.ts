import { apiRequest } from './apiClient';

type ApiResponse<T> = {
  success: true;
  data: T;
};

export type OrderSummary = {
  id: string;
  status: string | null;
  paymentStatus: string | null;
  amounts: {
    currency: string;
    subtotal: number;
    shippingFee: number;
    discount: number;
    total: number;
  };
  summary: {
    itemCount: number;
    totalQuantity: number;
  };
  firstProduct: {
    name: string | null;
    imageUrl: string | null;
  };
  createdAt: string | null;
};

export type OrderDetail = OrderSummary & {
  address: null | {
    id: string;
    recipientName: string | null;
    phoneNumber: string | null;
    addressDetail: string | null;
    city: string | null;
  };
  items: Array<{
    id: string;
    productId: string;
    variantId: string;
    productName: string | null;
    variantLabel: string | null;
    quantity: number;
    price: number;
    lineTotal: number;
    imageUrl: string | null;
    isReviewed: boolean;
  }>;
  history: Array<{
    previousStatus: string | null;
    nextStatus: string | null;
    comment: string | null;
    createdAt: string | null;
  }>;
};

export type OrderListResult = {
  items: OrderSummary[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
};

export async function getOrders(
  page = 1,
  status: string | null = null
): Promise<OrderListResult> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: '10'
  });
  if (status) {
    params.set('status', status);
  }
  const response = await apiRequest<ApiResponse<OrderListResult>>(
    `/orders?${params}`
  );
  return response.data;
}

export async function getOrderDetail(orderId: string): Promise<OrderDetail> {
  const response = await apiRequest<ApiResponse<OrderDetail>>(
    `/orders/${encodeURIComponent(orderId)}`
  );
  return response.data;
}
