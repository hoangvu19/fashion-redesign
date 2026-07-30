import {
  apiRequest
} from './apiClient';

export type ProfileGender =
  | 'MALE'
  | 'FEMALE'
  | 'OTHER';

export type ProfileAddress = {
  id: string;
  recipientName: string;
  phoneNumber: string;
  addressDetail: string;
  city: string;
  isDefault: boolean;
};

export type ProfileRecentOrder = {
  id: string;
  title: string;
  imageUrl: string | null;
  status: string | null;
  paymentStatus: string | null;
  total: number;
  createdAt: string | null;
};

export type ProfileMembership = {
  tierCode: string;
  tierName: string;
  minimumPoints: number;
  discountRate: number;
  currentPoints: number;
  accumulatedPoints: number;
};

export type ProfileStats = {
  orderCount: number;
  totalSpent: number;
  voucherCount: number;
  favoriteCount: number;
};

export type ProfileOverview = {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  avatarUrl: string | null;
  status: string;
  gender: ProfileGender | null;
  genderLabel: string | null;
  birthdate: string | null;
  joinedAt: string | null;
  city: string | null;
  membership: ProfileMembership;
  stats: ProfileStats;
  addresses: ProfileAddress[];
  recentOrders: ProfileRecentOrder[];
};

export type UpdateProfileInput = {
  fullName?: string;
  phoneNumber?: string | null;
  avatarUrl?: string | null;
  gender?: ProfileGender | null;
  birthdate?: string | null;
};

type ProfileApiResponse = {
  success: true;
  data: ProfileOverview;
};

export async function getProfile():
Promise<ProfileOverview> {
  const response =
    await apiRequest<ProfileApiResponse>(
      '/profile'
    );

  return response.data;
}

export async function updateProfile(
  input: UpdateProfileInput
): Promise<ProfileOverview> {
  const response =
    await apiRequest<ProfileApiResponse>(
      '/profile',
      {
        method:
          'PATCH',

        body:
          JSON.stringify(input)
      }
    );

  return response.data;
}