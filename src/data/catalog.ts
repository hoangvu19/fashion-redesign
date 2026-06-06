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

type ProductTemplate = Omit<Product, 'id' | 'name' | 'segment'> & {
  baseName: string;
};

const productBadges = ['Mới về', 'Bán chạy', 'Sale'] as const;

const variantLabels = {
  nu: ['Core', 'Studio', 'Limited'],
  nam: ['Signature', 'Relax', 'Premium'],
  phukien: ['Daily', 'Travel', 'Luxury'],
} as const;

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildSegmentProducts(segment: ProductSegment, templates: ProductTemplate[]) {
  return templates.flatMap((template, templateIndex) =>
    variantLabels[segment].map((variantLabel, variantIndex) => {
      const priceBoost = 1 + variantIndex * 0.08 + templateIndex * 0.015;
      const price = Math.round(template.price * priceBoost);
      const originalPrice = Math.round(price * (1.1 + ((templateIndex + variantIndex) % 3) * 0.15));
      const rating = Number(Math.min(5, template.rating + (variantIndex === 0 ? 0 : variantIndex === 1 ? 0.03 : 0.05)).toFixed(1));
      const sold = template.sold + variantIndex * 42 + templateIndex * 18;
      const image = `${template.image}${template.image.includes('?') ? '&' : '?'}v=${templateIndex + 1}-${variantIndex + 1}`;
      const badge = productBadges[variantIndex] ?? 'Mới về';

      return {
        ...template,
        id: `${segment}-${slugify(template.baseName)}-${variantIndex + 1}`,
        segment,
        name: `${template.baseName} ${variantLabel}`,
        badge,
        price,
        originalPrice,
        rating,
        sold,
        image,
        reviewCount: Math.max(24, Math.round(sold * 0.18)),
        shippingNote: 'Miễn phí vận chuyển - Áp dụng cho đơn từ 300K',
        returnNote: 'Đổi trả trong 7 ngày nếu sản phẩm lỗi hoặc không đúng mô tả',
      };
    }),
  );
}

export const categories: CategoryTile[] = [
  { name: 'Thời trang Nữ', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400', accent: '#f472b6' },
  { name: 'Thời trang Nam', image: 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=400', accent: '#334155' },
  { name: 'Phụ kiện', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', accent: '#f59e0b' },
  { name: 'Đầm váy', image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400', accent: '#fb7185' },
  { name: 'Áo thun', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', accent: '#94a3b8' },
  { name: 'Áo sơ mi', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400', accent: '#60a5fa' },
  { name: 'Quần jeans', image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400', accent: '#2563eb' },
  { name: 'Áo khoác', image: 'https://images.unsplash.com/photo-1495385794356-15371f348c31?w=400', accent: '#64748b' },
  { name: 'Đồ thể thao', image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400', accent: '#22c55e' },
  { name: 'Túi xách', image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400', accent: '#d97706' },
  { name: 'Giày & dép', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', accent: '#111827' },
  { name: 'Hàng mới về', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400', accent: '#f97316' },
  { name: 'Bán chạy', image: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=400', accent: '#ef4444' },
  { name: 'Khuyến mãi', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400', accent: '#dc2626' },
  { name: 'AIRism', image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=400', accent: '#38bdf8' },
  { name: 'Linen', image: 'https://images.unsplash.com/photo-1453486030486-0a5ffcd82cd9?w=400', accent: '#c4b5fd' },
  { name: 'UV Protection', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400', accent: '#0f172a' },
  { name: 'Special Edit', image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=400', accent: '#111827' },
];

const womenTemplates: ProductTemplate[] = [
  { baseName: 'Đầm Linen Soft Bloom', category: 'Đầm', badge: 'New season', price: 459000, originalPrice: 699000, rating: 4.9, sold: 1280, image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=900', description: 'Đầm linen thoáng mát, form nhẹ và tôn dáng cho những ngày nắng đẹp.', colors: ['Kem', 'Hồng đất', 'Xanh olive'], sizes: ['S', 'M', 'L'] },
  { baseName: 'Áo Blouse Whisper Silk', category: 'Áo blouse', badge: 'Trending', price: 329000, originalPrice: 499000, rating: 4.8, sold: 940, image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900', description: 'Blouse mềm mịn, cổ thanh lịch, dễ phối cùng quần tây hoặc chân váy.', colors: ['Trắng', 'Ivory', 'Xanh phấn'], sizes: ['S', 'M', 'L'] },
  { baseName: 'Sơ Mi Cotton Minimal Line', category: 'Áo sơ mi', badge: 'Office ready', price: 389000, originalPrice: 579000, rating: 4.7, sold: 860, image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=900', description: 'Sơ mi cotton tối giản, form gọn gàng, phù hợp đi làm và đi chơi.', colors: ['Trắng', 'Xanh nhạt', 'Be'], sizes: ['S', 'M', 'L'] },
  { baseName: 'Chân Váy Pleated Motion', category: 'Chân váy', badge: 'New arrival', price: 299000, originalPrice: 459000, rating: 4.8, sold: 730, image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900', description: 'Chân váy xếp ly nhẹ, chuyển động tự nhiên và giữ phom đẹp cả ngày.', colors: ['Đen', 'Kem', 'Nâu'], sizes: ['S', 'M', 'L'] },
  { baseName: 'Áo Khoác Tweed Urban Chic', category: 'Áo khoác', badge: 'Premium', price: 799000, originalPrice: 1199000, rating: 4.9, sold: 510, image: 'https://images.unsplash.com/photo-1495385794356-15371f348c31?w=900', description: 'Áo khoác tweed sang trọng, nhấn mạnh vai và tạo cảm giác chỉn chu.', colors: ['Đen', 'Kem', 'Xanh navy'], sizes: ['S', 'M', 'L'] },
  { baseName: 'Set Đồ Knit Comfort Duo', category: 'Set đồ', badge: 'Best seller', price: 549000, originalPrice: 829000, rating: 4.8, sold: 1200, image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=900', description: 'Set knit mềm, mặc riêng hay phối layer đều ổn, hợp ngày cuối tuần.', colors: ['Be', 'Xám', 'Xanh mint'], sizes: ['S', 'M', 'L'] },
  { baseName: 'Quần Tây Relaxed Tailoring', category: 'Quần tây', badge: 'Office pick', price: 439000, originalPrice: 659000, rating: 4.7, sold: 670, image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=900', description: 'Quần tây dáng relaxed, dễ đi làm, dễ phối với áo sơ mi hay blazer.', colors: ['Đen', 'Nâu', 'Xám'], sizes: ['S', 'M', 'L'] },
  { baseName: 'Áo Len Cozy Layer', category: 'Áo len', badge: 'Warm choice', price: 349000, originalPrice: 529000, rating: 4.8, sold: 820, image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=900', description: 'Áo len nhẹ, giữ ấm vừa đủ và thích hợp layering trong tiết trời dịu.', colors: ['Kem', 'Hồng', 'Xanh pastel'], sizes: ['S', 'M', 'L'] },
  { baseName: 'Đầm Party Satin Glow', category: 'Đầm', badge: 'Party night', price: 589000, originalPrice: 889000, rating: 4.9, sold: 560, image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900', description: 'Đầm satin nổi bật, bắt sáng tốt và hợp tiệc tối, sự kiện.', colors: ['Đen', 'Đỏ rượu', 'Xanh đậm'], sizes: ['S', 'M', 'L'] },
  { baseName: 'Áo Thun Boxy Everyday', category: 'Áo thun', badge: 'Daily wear', price: 219000, originalPrice: 349000, rating: 4.7, sold: 1640, image: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=900', description: 'Áo thun form boxy, cotton dày vừa, mặc hằng ngày rất thoải mái.', colors: ['Trắng', 'Đen', 'Xám'], sizes: ['S', 'M', 'L'] },
  { baseName: 'Cardigan Soft Breeze', category: 'Áo khoác', badge: 'Layering', price: 299000, originalPrice: 469000, rating: 4.8, sold: 760, image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=900', description: 'Cardigan nhẹ, giúp outfit có chiều sâu mà vẫn gọn gàng.', colors: ['Kem', 'Be', 'Xanh xám'], sizes: ['S', 'M', 'L'] },
];

const menTemplates: ProductTemplate[] = [
  { baseName: 'Blazer Relaxed Tailoring', category: 'Blazer', badge: 'Office ready', price: 789000, originalPrice: 1090000, rating: 4.9, sold: 630, image: 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=900', description: 'Blazer dáng relaxed, form sạch và đứng, phù hợp đi làm hoặc dự sự kiện.', colors: ['Xanh navy', 'Đen', 'Xám than'], sizes: ['M', 'L', 'XL', 'XXL'] },
  { baseName: 'Áo Thun Cotton Heavyweight', category: 'Áo thun', badge: 'Best seller', price: 239000, originalPrice: 379000, rating: 4.8, sold: 2150, image: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=900', description: 'Áo thun heavyweight, giữ phom tốt, dễ phối layer và mặc lâu bền.', colors: ['Đen', 'Trắng', 'Xám'], sizes: ['M', 'L', 'XL'] },
  { baseName: 'Sơ Mi Oxford Smart Fit', category: 'Áo sơ mi', badge: 'Office pick', price: 349000, originalPrice: 529000, rating: 4.7, sold: 980, image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900', description: 'Sơ mi Oxford smart fit, gọn gàng, phù hợp lịch trình công sở.', colors: ['Trắng', 'Xanh nhạt', 'Xám'], sizes: ['M', 'L', 'XL'] },
  { baseName: 'Quần Jeans Straight Core', category: 'Quần jeans', badge: 'Classic', price: 459000, originalPrice: 699000, rating: 4.8, sold: 1430, image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=900', description: 'Quần jeans straight, dễ mặc, giữ form tốt và bền màu.', colors: ['Xanh denim', 'Đen wash', 'Xám'], sizes: ['30', '32', '34', '36'] },
  { baseName: 'Hoodie Fleece Weekend', category: 'Hoodie', badge: 'Comfort pick', price: 399000, originalPrice: 599000, rating: 4.9, sold: 1120, image: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=900', description: 'Hoodie fleece mềm, ấm và rất hợp style casual cuối tuần.', colors: ['Xám', 'Đen', 'Nâu'], sizes: ['M', 'L', 'XL'] },
  { baseName: 'Áo Polo Clean Line', category: 'Áo polo', badge: 'Daily wear', price: 279000, originalPrice: 429000, rating: 4.7, sold: 860, image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=900', description: 'Polo form gọn, lịch sự nhưng vẫn thoải mái cho mọi ngày.', colors: ['Trắng', 'Navy', 'Xanh lá'], sizes: ['M', 'L', 'XL'] },
  { baseName: 'Quần Tây Slim Office', category: 'Quần tây', badge: 'Formal', price: 419000, originalPrice: 629000, rating: 4.8, sold: 700, image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=900', description: 'Quần tây slim, phù hợp họp hành, phỏng vấn và môi trường công sở.', colors: ['Đen', 'Xanh than', 'Xám'], sizes: ['30', '32', '34', '36'] },
  { baseName: 'Áo Khoác Bomber Urban', category: 'Áo khoác', badge: 'Streetwear', price: 549000, originalPrice: 799000, rating: 4.8, sold: 940, image: 'https://images.unsplash.com/photo-1495385794356-15371f348c31?w=900', description: 'Bomber nhẹ, dễ phối sneaker và tạo điểm nhấn streetwear rõ nét.', colors: ['Đen', 'Xanh olive', 'Xám'], sizes: ['M', 'L', 'XL'] },
  { baseName: 'Shorts Cargo Utility', category: 'Quần shorts', badge: 'Utility', price: 319000, originalPrice: 469000, rating: 4.6, sold: 1200, image: 'https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?w=900', description: 'Shorts cargo rộng rãi, tiện dụng cho di chuyển và du lịch.', colors: ['Be', 'Xanh rêu', 'Đen'], sizes: ['M', 'L', 'XL'] },
  { baseName: 'Áo Len Merino Light', category: 'Áo len', badge: 'Premium', price: 489000, originalPrice: 729000, rating: 4.9, sold: 510, image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900', description: 'Áo len merino nhẹ, ấm vừa phải, tạo cảm giác cao cấp và tinh tế.', colors: ['Kem', 'Nâu', 'Than'], sizes: ['M', 'L', 'XL'] },
];

const accessoryTemplates: ProductTemplate[] = [
  { baseName: 'Balo Canvas Weekend', category: 'Balo', badge: 'Travel pick', price: 329000, originalPrice: 490000, rating: 4.7, sold: 940, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900', description: 'Balo canvas gọn nhẹ, đủ cho đi học, đi làm và du lịch ngắn ngày.', colors: ['Be', 'Nâu', 'Đen'], sizes: ['One size'] },
  { baseName: 'Túi Tote City Carry', category: 'Túi tote', badge: 'Daily bag', price: 219000, originalPrice: 329000, rating: 4.8, sold: 1680, image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=900', description: 'Túi tote dễ phối, mang được nhiều đồ và hợp style tối giản.', colors: ['Kem', 'Xanh olive', 'Đen'], sizes: ['One size'] },
  { baseName: 'Ví Da Mini Fold', category: 'Ví da', badge: 'Gift idea', price: 189000, originalPrice: 289000, rating: 4.7, sold: 880, image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=900', description: 'Ví da mini gập gọn, bền và rất hợp mang theo hàng ngày.', colors: ['Nâu', 'Đen', 'Xanh navy'], sizes: ['One size'] },
  { baseName: 'Mũ Lưỡi Trai Urban Cap', category: 'Mũ', badge: 'Street style', price: 129000, originalPrice: 199000, rating: 4.6, sold: 1320, image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=900', description: 'Mũ lưỡi trai basic, dễ phối và tạo điểm nhấn casual.', colors: ['Đen', 'Be', 'Xanh rêu'], sizes: ['One size'] },
  { baseName: 'Kính Mát Polar Edge', category: 'Kính mát', badge: 'UV protection', price: 259000, originalPrice: 399000, rating: 4.8, sold: 760, image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900', description: 'Kính mát phong cách hiện đại, bảo vệ mắt và nâng outfit rõ rệt.', colors: ['Đen', 'Nâu khói', 'Bạc'], sizes: ['One size'] },
  { baseName: 'Thắt Lưng Leather Core', category: 'Thắt lưng', badge: 'Essential', price: 169000, originalPrice: 259000, rating: 4.7, sold: 1040, image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900', description: 'Thắt lưng da gọn, bền và phù hợp nhiều outfit khác nhau.', colors: ['Đen', 'Nâu', 'Xanh than'], sizes: ['One size'] },
  { baseName: 'Giày Sneaker Clean Run', category: 'Giày sneaker', badge: 'Best seller', price: 699000, originalPrice: 999000, rating: 4.9, sold: 1840, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900', description: 'Sneaker nhẹ, êm và hợp cả đi phố lẫn di chuyển nhiều.', colors: ['Trắng', 'Đen', 'Xám'], sizes: ['39', '40', '41', '42', '43'] },
  { baseName: 'Khăn Choàng Soft Wrap', category: 'Khăn', badge: 'Soft touch', price: 149000, originalPrice: 229000, rating: 4.8, sold: 650, image: 'https://images.unsplash.com/photo-1453486030486-0a5ffcd82cd9?w=900', description: 'Khăn choàng mềm, tăng độ ấm và tạo lớp hoàn thiện cho outfit.', colors: ['Kem', 'Be', 'Xám'], sizes: ['One size'] },
  { baseName: 'Đồng Hồ Chrono Touch', category: 'Đồng hồ', badge: 'Premium', price: 1490000, originalPrice: 2190000, rating: 4.9, sold: 320, image: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=900', description: 'Đồng hồ thiết kế tinh gọn, sang trọng và dễ phối với mọi phong cách.', colors: ['Đen', 'Bạc', 'Nâu'], sizes: ['One size'] },
  { baseName: 'Khuyên Tai Pearl Drop', category: 'Trang sức', badge: 'Elegant', price: 159000, originalPrice: 239000, rating: 4.8, sold: 640, image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=900', description: 'Khuyên tai ngọc trai nhỏ gọn, giúp outfit sáng hơn mà vẫn tinh tế.', colors: ['Bạc', 'Vàng', 'Ngọc trai'], sizes: ['One size'] },
];

export const products: Product[] = [
  ...buildSegmentProducts('nu', womenTemplates),
  ...buildSegmentProducts('nam', menTemplates),
  ...buildSegmentProducts('phukien', accessoryTemplates),
];

export const vendors: Vendor[] = [
  {
    name: 'Summer Lab',
    city: 'Đà Nẵng',
    rating: 4.9,
    products: 234,
    logo: 'https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?w=400',
  },
  {
    name: 'Studio 21',
    city: 'Hà Nội',
    rating: 4.8,
    products: 198,
    logo: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=400',
  },
  {
    name: 'Mono Wear',
    city: 'TP.HCM',
    rating: 4.7,
    products: 312,
    logo: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400',
  },
];

export const metrics = [
  { label: 'Shop đối tác', value: '1,000+' },
  { label: 'Sản phẩm', value: '90+' },
  { label: 'Đánh giá trung bình', value: '4.8/5' },
];
