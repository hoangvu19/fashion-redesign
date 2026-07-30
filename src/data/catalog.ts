export type ProductSegment = 'nu' | 'nam' | 'phukien';

export type Product = {
  id: string;
  name: string;
  segment: ProductSegment;
  category: string;
  badge: string;
  price: number;
  originalPrice: number;
  rating: number;
  sold: number;
  image: string;
  description: string;
  colors: string[];
  sizes: string[];
  reviewCount?: number;
  shippingNote?: string;
  returnNote?: string;
};

export type Vendor = {
  name: string;
  city: string;
  rating: number;
  products: number;
  logo: string;
};

export type CategoryTile = {
  name: string;
  image: string;
  accent: string;
};
