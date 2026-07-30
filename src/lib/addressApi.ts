import {
  apiRequest
} from './apiClient';

export type Address = {
  id: string;
  userId?: string;
  recipientName: string;
  phoneNumber: string;
  addressDetail: string;
  city: string;
  isDefault: boolean;
};

export type AddressInput = {
  recipientName: string;
  phoneNumber: string;
  addressDetail: string;
  city: string;
  isDefault?: boolean;
};

type AddressResponse = {
  success: true;
  data: Address;
};

type AddressListResponse = {
  success: true;
  data: {
    items: Address[];
    count: number;
  };
};

type DeleteAddressResponse = {
  success: true;
  data: {
    deletedAddressId: string;
    replacementDefaultAddress: Address | null;
  };
};

export async function getAddresses():
Promise<Address[]> {
  const response =
    await apiRequest<AddressListResponse>(
      '/addresses'
    );

  return Array.isArray(
    response.data.items
  )
    ? response.data.items
    : [];
}

export async function createAddress(
  input: AddressInput
): Promise<Address> {
  const response =
    await apiRequest<AddressResponse>(
      '/addresses',
      {
        method:
          'POST',

        body:
          JSON.stringify(input)
      }
    );

  return response.data;
}

export async function updateAddress(
  addressId: string,
  input: Omit<
    AddressInput,
    'isDefault'
  >
): Promise<Address> {
  const response =
    await apiRequest<AddressResponse>(
      `/addresses/${encodeURIComponent(
        addressId
      )}`,
      {
        method:
          'PATCH',

        body:
          JSON.stringify(input)
      }
    );

  return response.data;
}

export async function setDefaultAddress(
  addressId: string
): Promise<Address> {
  const response =
    await apiRequest<AddressResponse>(
      `/addresses/${encodeURIComponent(
        addressId
      )}/default`,
      {
        method:
          'PATCH'
      }
    );

  return response.data;
}

export async function deleteAddress(
  addressId: string
): Promise<DeleteAddressResponse['data']> {
  const response =
    await apiRequest<DeleteAddressResponse>(
      `/addresses/${encodeURIComponent(
        addressId
      )}`,
      {
        method:
          'DELETE'
      }
    );

  return response.data;
}
