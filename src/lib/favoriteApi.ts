import { apiRequest } from './apiClient';
import {
  mapApiProduct
} from './catalogApi';
import type { Product } from '../data/catalog';

type ApiResponse<T> = {
  success: true;
  data: T;
};

export type FavoriteResult = {
  items: Product[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
};

export async function getFavorites(): Promise<FavoriteResult> {
  const response = await apiRequest<ApiResponse<{
    items: unknown[];
    pagination: FavoriteResult['pagination'];
  }>>('/favorites?page=1&pageSize=50');
  return {
    items: response.data.items.map(mapApiProduct),
    pagination: response.data.pagination
  };
}

export async function addFavorite(productId: string): Promise<void> {
  await apiRequest(`/favorites/${encodeURIComponent(productId)}`, {
    method: 'POST'
  });
}

export async function removeFavorite(productId: string): Promise<void> {
  await apiRequest(`/favorites/${encodeURIComponent(productId)}`, {
    method: 'DELETE'
  });
}
