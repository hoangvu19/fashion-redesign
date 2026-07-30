import {
  apiRequest
} from './apiClient';

export interface CartProduct {
  id: string;
  name: string;
  imageUrl: string | null;
  status: string | null;
  isDeleted: boolean;
}

export interface CartVariant {
  id: string;
  label: string | null;
  sku: string | null;
  isDeleted: boolean;
}

export interface CartVendor {
  id: string;
  name: string;
  status: string | null;
  isDeleted: boolean;
}

export interface CartAvailability {
  availableStock: number;
  hasEnoughStock: boolean;
  isPurchasable: boolean;
}

export interface CartItem {
  id: string;
  quantity: number;
  price: number;
  originalPrice: number | null;
  lineTotal: number;
  updatedAt: string | null;

  product: CartProduct;
  variant: CartVariant;
  vendor: CartVendor;
  availability: CartAvailability;
}

export interface CartSummary {
  itemCount: number;
  totalQuantity: number;
  subtotal: number;
  unavailableItemCount: number;
}

export interface CurrentCart {
  id: string | null;
  userId: string;
  currency: string;
  createdAt: string | null;
  updatedAt: string | null;
  items: CartItem[];
  summary: CartSummary;
}

interface CurrentCartApiResponse {
  success: true;
  data: CurrentCart;
}

export async function getCurrentCart():
Promise<CurrentCart> {
  const response =
    await apiRequest<CurrentCartApiResponse>(
      '/cart'
    );

  return {
    ...response.data,

    items:
      Array.isArray(
        response.data.items
      )
        ? response.data.items
        : [],

    summary: {
      itemCount:
        Number(
          response.data.summary
            ?.itemCount || 0
        ),

      totalQuantity:
        Number(
          response.data.summary
            ?.totalQuantity || 0
        ),

      subtotal:
        Number(
          response.data.summary
            ?.subtotal || 0
        ),

      unavailableItemCount:
        Number(
          response.data.summary
            ?.unavailableItemCount || 0
        )
    }
  };
}

export interface AddCartItemInput {
  variantId: string;
  quantity: number;
}

export async function addCartItem(
  input: AddCartItemInput
): Promise<CurrentCart> {
  const response =
    await apiRequest<CurrentCartApiResponse>(
      '/cart/items',
      {
        method:
          'POST',

        body:
          JSON.stringify({
            variantId:
              input.variantId,

            quantity:
              input.quantity
          })
      }
    );

  return response.data;
}

export async function removeCartItem(
  cartItemId: string
): Promise<CurrentCart> {
  const normalizedCartItemId =
    String(cartItemId).trim();

  const response =
    await apiRequest<CurrentCartApiResponse>(
      `/cart/items/${encodeURIComponent(
        normalizedCartItemId
      )}`,
      {
        method:
          'DELETE'
      }
    );

  return response.data;
}

export async function updateCartItemQuantity(
  cartItemId: string,
  quantity: number
): Promise<CurrentCart> {
  const response =
    await apiRequest<CurrentCartApiResponse>(
      `/cart/items/${encodeURIComponent(
        String(cartItemId).trim()
      )}`,
      {
        method:
          'PATCH',

        body:
          JSON.stringify({
            quantity
          })
      }
    );

  return response.data;
}
