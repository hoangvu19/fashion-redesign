import { apiRequest } from './apiClient';

type ApiResponse<T> = {
  success: true;
  data: T;
};

export type Voucher = {
  id: number;
  code: string;
  title: string;
  discountType: string;
  discountValue: number;
  minOrderValue: number | null;
  maxDiscountAmount: number | null;
  startedAt: string;
  expiredAt: string;
  totalQuantity: number;
  usedQuantity: number;
  receivedAt: string;
};

export async function getVouchers(): Promise<Voucher[]> {
  const response = await apiRequest<ApiResponse<{
    items: Voucher[];
  }>>('/vouchers?page=1&pageSize=50');
  return response.data.items;
}
