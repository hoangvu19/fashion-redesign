const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ??
  'http://localhost:5000/api/v1';

export type HomeBanner = {
  id: number;
  title?: string | null;
  desktopImageUrl?: string | null;
  mobileImageUrl?: string | null;
  redirectUrl?: string | null;
  altText?: string | null;
  sortOrder?: number;
};

export type HomeCategory = {
  id: number;
  parentId?: number | null;
  name: string;
  slug: string;
  accentColor?: string | null;
  imageUrl?: string | null;
  displayOrder?: number;
};

export type HomeProduct = {
  id: number;
  name: string;
  segment?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  price: number;
  originalPrice: number;
  discountPercent: number;
  soldCount: number;
  availableStock: number;
  stockStatus: 'IN_STOCK' | 'OUT_OF_STOCK' | string;
  category?: {
    id?: number;
    name?: string;
    slug?: string;
  };
  vendor?: {
    id?: number;
    name?: string;
    slug?: string;
  };
  createdAt?: string | null;
};

export type FeaturedVendor = {
  id: number;
  name: string;
  slug?: string | null;
  city?: string | null;
  rating?: number;
  logoUrl?: string | null;
  productCount?: number;
  soldCount?: number;
};

export type HomePageData = {
  banners: HomeBanner[];
  categories: HomeCategory[];
  sections: {
    recommendedProducts: HomeProduct[];
    newestProducts: HomeProduct[];
    bestSellerProducts: HomeProduct[];
    saleProducts: HomeProduct[];
  };
  featuredVendors: FeaturedVendor[];
  generatedAt?: string;
};

type ApiSuccessResponse<T> = {
  success: true;
  data: T;
};

type ApiErrorResponse = {
  success: false;
  error?: {
    code?: string;
    message?: string;
  };
  message?: string;
};

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    }
  );

  let payload:
    | ApiSuccessResponse<T>
    | ApiErrorResponse
    | null = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errorPayload =
      payload as ApiErrorResponse | null;

    throw new Error(
      errorPayload?.error?.message ??
      errorPayload?.message ??
      `Request thất bại: ${response.status}`
    );
  }

  const successPayload =
    payload as ApiSuccessResponse<T>;

  return successPayload.data;
}

export async function getHomePage(): Promise<HomePageData> {
  return request<HomePageData>('/home');
}
