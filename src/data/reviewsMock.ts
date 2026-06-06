export type Review = {
  id: string;
  productId: string;
  author: string;
  rating: number;
  title?: string;
  body: string;
  date: string; // ISO
  images?: string[];
  helpfulCount?: number;
};

const sampleReviews: Review[] = [
  {
    id: 'r1',
    productId: 'nu-dam-linen-soft-bloom-1',
    author: 'Lan',
    rating: 5,
    title: 'Rất ưng',
    body: 'Đầm đẹp, chất liệu mát và tôn dáng như mô tả.',
    date: '2024-03-12',
    images: ['https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=200'],
    helpfulCount: 12,
  },
  {
    id: 'r2',
    productId: 'nu-dam-linen-soft-bloom-1',
    author: 'Hà',
    rating: 4,
    title: 'Đẹp nhưng hơi chật',
    body: 'Form chuẩn, nhưng mình nên lấy size lớn hơn.',
    date: '2024-03-20',
    images: ['https://images.unsplash.com/photo-1483985988355-763728e1935b?w=200'],
    helpfulCount: 8,
  },
  { id: 'r3', productId: 'nam-blazer-relaxed-tailoring-1', author: 'Minh', rating: 5, title: 'Chất lượng', body: 'Blazer đứng form, vải tốt. Giao nhanh.', date: '2024-02-28', helpfulCount: 5 },
  { id: 'r4', productId: 'phukien-balo-canvas-weekend-1', author: 'Quỳnh', rating: 4, title: 'Tiện dụng', body: 'Balo nhẹ, nhiều ngăn. Tuy nhiên quai cần gia cố.', date: '2024-01-15', helpfulCount: 3 },
];

export function getReviewsFor(productId: string) {
  const found = sampleReviews.filter((r) => r.productId === productId);
  if (found.length) return found;
  // fallback: generate a small synthetic review so pages never look empty
  return [
    {
      id: `fallback-${productId}-1`,
      productId,
      author: 'Khách hàng',
      rating: 4,
      title: 'Hài lòng',
      body: 'Sản phẩm tương đối tốt, giao hàng đúng hẹn.',
      date: new Date().toISOString().slice(0, 10),
      helpfulCount: 0,
    },
  ];
}

export function getAverageRating(productId: string) {
  const reviews = getReviewsFor(productId);
  const sum = reviews.reduce((s, r) => s + r.rating, 0);
  return Number((sum / reviews.length).toFixed(1));
}

export const reviewCountFor = (productId: string) => getReviewsFor(productId).length;
