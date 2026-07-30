import { apiRequest } from './apiClient';
import type {
  Product,
  ProductSegment
} from '../data/catalog';

type Json =
  Record<string, any>;

type Success<T> = {
  success: true;
  data: T;
};

export type CatalogResult = {
  items: Product[];

  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
};

export type ProductDetailView =
  Product & {
    discountPercent: number;

    images: string[];

    variants: Array<{
      id: string;
      label: string;
      sku: string;
      price: number;
      originalPrice: number;
      sold: number;
    }>;

    vendor: null | {
      id: string;
      name: string;
      city: string;
      rating: number;
      logoUrl: string | null;
    };

    brand: null | {
      id: string;
      name: string;
      logoUrl: string | null;
    };
  };

export type ProductReviewView = {
  id: string;
  author: string;
  rating: number;
  title?: string;
  body: string;
  date: string;
  images?: string[];
  helpfulCount?: number;
};

export type ProductReviewsResult = {
  productId: string;

  summary: {
    averageRating: number;
    totalReviews: number;

    ratingDistribution:
      Record<
        1 | 2 | 3 | 4 | 5,
        number
      >;
  };

  items: ProductReviewView[];
};

const obj = (
  value: unknown
): Json =>
  value &&
  typeof value === 'object' &&
  !Array.isArray(value)
    ? value as Json
    : {};

const text = (
  ...values: unknown[]
): string =>
  values
    .map(value =>
      typeof value === 'number'
        ? String(value)
        : typeof value === 'string'
          ? value.trim()
          : ''
    )
    .find(Boolean) ||
  '';

const num = (
  ...values: unknown[]
): number => {
  for (const value of values) {
    const parsed =
      Number(value);

    if (
      Number.isFinite(parsed)
    ) {
      return parsed;
    }
  }

  return 0;
};

function segmentOf(
  value: unknown
): ProductSegment {
  const valueText =
    text(value)
      .toLowerCase();

  if (
    [
      'nu',
      'nữ',
      'women',
      'female'
    ].includes(valueText)
  ) {
    return 'nu';
  }

  if (
    [
      'nam',
      'men',
      'male'
    ].includes(valueText)
  ) {
    return 'nam';
  }

  return 'phukien';
}

function strings(
  value: unknown,
  key = 'url'
): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map(item => {
      if (
        typeof item === 'string'
      ) {
        return item.trim();
      }

      const itemObject =
        obj(item);

      return text(
        itemObject[key],
        itemObject.imageUrl,
        itemObject.urlReviewImage,
        itemObject.label,
        itemObject.name
      );
    })
    .filter(
      (
        item
      ): item is string =>
        Boolean(item)
    );
}

function categoryOf(
  value: unknown
): string {
  if (
    typeof value === 'string'
  ) {
    return value;
  }

  const category =
    obj(value);

  return text(
    category.name,
    category.nameCategory,
    category.slug
  );
}

export function mapApiProduct(
  value: unknown
): Product {
  const raw =
    obj(value);

  const segment =
    segmentOf(
      raw.segment ??
      raw.segmentProduct
    );

  const images =
    Array.isArray(raw.images)
      ? raw.images
      : [];

  const firstImage =
    obj(images[0]);

  const price =
    num(
      raw.price,
      raw.minPrice,
      raw.priceVariant
    );

  const originalPrice =
    num(
      raw.originalPrice,
      raw.maxOriginalPrice,
      raw.originalPriceVariant,
      price
    ) || price;

  const discount =
    num(
      raw.discountPercent,
      raw.discount
    );

  const sold =
    num(
      raw.sold,
      raw.soldCount
    );

  const colors =
    strings(
      raw.colors,
      'value'
    );

  const sizes =
    strings(
      raw.sizes,
      'value'
    );

  return {
    id:
      text(
        raw.id,
        raw.productId,
        raw.idProduct
      ),

    name:
      text(
        raw.name,
        raw.productName,
        raw.baseNameProduct
      ),

    segment,

    category:
      categoryOf(
        raw.category
      ),

    badge:
      text(raw.badge) ||
      (discount > 0 ? 'Sale' : ''),

    price,

    originalPrice,

    rating:
      num(
        raw.rating,
        raw.averageRating
      ),

    sold,

    image:
      text(
        raw.imageUrl,
        raw.image,
        raw.imageUrlProduct,
        firstImage.url,
        firstImage.imageUrl
      ),

    description:
      text(
        raw.description,
        raw.productDescription,
        raw.descriptionProduct
      ),

    colors,

    sizes,

    reviewCount:
      num(
        raw.reviewCount,
        raw.totalReviews
      ),

    shippingNote:
      text(raw.shippingNote),

    returnNote:
      text(raw.returnNote)
  };
}

function mapDetail(
  value: unknown
): ProductDetailView {
  const raw =
    obj(value);

  const base =
    mapApiProduct(raw);

  const vendor =
    obj(raw.vendor);

  const brand =
    obj(raw.brand);

  const images =
    strings(raw.images);

  const variants =
    Array.isArray(
      raw.variants
    )
      ? raw.variants.map(
          value => {
            const variant =
              obj(value);

            const price =
              num(
                variant.price,
                variant.priceVariant
              );

            return {
              id:
                text(
                  variant.id,
                  variant.variantId,
                  variant.idVariant
                ),

              label:
                text(
                  variant.label,
                  variant.variantLabel,
                  variant.name
                ),

              sku:
                text(
                  variant.sku
                ),

              price,

              originalPrice:
                num(
                  variant.originalPrice,
                  variant.originalPriceVariant,
                  price
                ) || price,

              sold:
                num(
                  variant.sold,
                  variant.soldCount,
                  variant.soldVariant
                )
            };
          }
        )
      : [];

  return {
    ...base,

    discountPercent:
      num(
        raw.discountPercent,
        raw.discount
      ),

    images:
      images.length
        ? images
        : [
            base.image
          ],

    variants,

    vendor:
      Object.keys(
        vendor
      ).length
        ? {
            id:
              text(
                vendor.id,
                vendor.vendorId
              ),

            name:
              text(
                vendor.name,
                vendor.vendorName
              ),

            city:
              text(
                vendor.city
              ),

            rating:
              num(
                vendor.rating
              ),

            logoUrl:
              text(
                vendor.logoUrl,
                vendor.logo
              ) || null
          }
        : null,

    brand:
      Object.keys(
        brand
      ).length
        ? {
            id:
              text(
                brand.id,
                brand.brandId
              ),

            name:
              text(
                brand.name
              ),

            logoUrl:
              text(
                brand.logoUrl,
                brand.logo
              ) || null
          }
        : null
  };
}

function mapReview(
  value: unknown
): ProductReviewView {
  const raw =
    obj(value);

  const user =
    obj(
      raw.user ??
      raw.author ??
      raw.reviewer
    );

  const dateValue =
    text(
      raw.date,
      raw.createdAt
    );

  const date =
    dateValue
      ? new Date(dateValue)
      : null;

  const author =
    typeof raw.author ===
    'string'
      ? raw.author
      : text(
          raw.authorName,
          raw.reviewerName,
          raw.fullName,
          user.fullName,
          user.name
        );

  return {
    id:
      text(
        raw.id,
        raw.reviewId,
        raw.idReview
      ),

    author,

    rating:
      num(
        raw.rating,
        raw.ratingReview
      ),

    title:
      text(
        raw.title,
        raw.reviewTitle
      ) || undefined,

    body:
      text(
        raw.body,
        raw.content,
        raw.comment,
        raw.commentText,
        raw.bodyReview
      ),

    date:
      date &&
      !Number.isNaN(
        date.getTime()
      )
        ? date.toLocaleDateString(
            'vi-VN'
          )
        : dateValue,

    images:
      strings(
        raw.images
      ),

    helpfulCount:
      num(
        raw.helpfulCount,
        raw.helpful
      )
  };
}

export async function getCatalog(
  query: {
    page?: number;
    pageSize?: number;
    segment?: string | null;
    category?: string | null;
    search?: string | null;
    sort?: string | null;
  } = {}
): Promise<CatalogResult> {
  const params =
    new URLSearchParams();

  Object.entries(
    query
  ).forEach(
    (
      [
        key,
        value
      ]
    ) => {
      if (
        value !== null &&
        value !== undefined &&
        value !== ''
      ) {
        params.set(
          key,
          String(value)
        );
      }
    }
  );

  const response =
    await apiRequest<
      Success<Json>
    >(
      `/catalog${
        params.size
          ? `?${params}`
          : ''
      }`
    );

  const data =
    obj(
      response.data
    );

  const rawItems =
    Array.isArray(
      data.items
    )
      ? data.items
      : Array.isArray(
          data.products
        )
        ? data.products
        : [];

  const items =
    rawItems.map(
      mapApiProduct
    );

  const pagination =
    obj(
      data.pagination
    );

  return {
    items,

    pagination: {
      page:
        num(
          pagination.page,
          1
        ),

      pageSize:
        num(
          pagination.pageSize,
          items.length
        ),

      totalItems:
        num(
          pagination.totalItems,
          pagination.total,
          items.length
        ),

      totalPages:
        num(
          pagination.totalPages,
          items.length
            ? 1
            : 0
        ),

      hasPreviousPage:
        Boolean(
          pagination.hasPreviousPage
        ),

      hasNextPage:
        Boolean(
          pagination.hasNextPage
        )
    }
  };
}

export async function getProductDetail(
  productId: string
): Promise<ProductDetailView> {
  const response =
    await apiRequest<
      Success<Json>
    >(
      `/products/${
        encodeURIComponent(
          productId
        )
      }`
    );

  return mapDetail(
    response.data
  );
}

export async function getProductReviews(
  productId: string,
  pageSize = 10
): Promise<ProductReviewsResult> {
  const response =
    await apiRequest<
      Success<Json>
    >(
      `/products/${
        encodeURIComponent(
          productId
        )
      }/reviews?page=1&pageSize=${
        pageSize
      }`
    );

  const data =
    obj(
      response.data
    );

  const summary =
    obj(
      data.summary
    );

  const distribution =
    obj(
      summary.ratingDistribution
    );

  const items =
    (
      Array.isArray(
        data.items
      )
        ? data.items
        : []
    ).map(
      mapReview
    );

  return {
    productId:
      text(
        data.productId,
        productId
      ),

    summary: {
      averageRating:
        num(
          summary.averageRating
        ),

      totalReviews:
        num(
          summary.totalReviews,
          items.length
        ),

      ratingDistribution: {
        1:
          num(
            distribution[1]
          ),

        2:
          num(
            distribution[2]
          ),

        3:
          num(
            distribution[3]
          ),

        4:
          num(
            distribution[4]
          ),

        5:
          num(
            distribution[5]
          )
      }
    },

    items
  };
}

export async function createProductReview(
  productId: string,
  input: {
    rating: number;
    body: string;
    images?: string[];
  }
): Promise<void> {
  await apiRequest(
    `/products/${encodeURIComponent(productId)}/reviews`,
    {
      method: 'POST',
      body: JSON.stringify(input)
    }
  );
}
