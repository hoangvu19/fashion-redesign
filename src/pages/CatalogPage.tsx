import { useMemo } from 'react';
import { ProductCard } from '../components/ProductCard';
import { SectionHeading } from '../components/SectionHeading';
import { products } from '../data/catalog';
import { useSearchParams, useNavigate } from 'react-router-dom';

export function CatalogPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const categoryParam = searchParams.get('category');
  const segmentParam = searchParams.get('segment');
  const preset = searchParams.get('preset');

  function navigateWithFilters(nextFilters: { segment?: string | null; category?: string | null; preset?: string | null }) {
    const nextParams = new URLSearchParams();
    const nextSegment = nextFilters.segment === undefined ? segmentParam : nextFilters.segment;
    const nextCategory = nextFilters.category === undefined ? categoryParam : nextFilters.category;
    const nextPreset = nextFilters.preset === undefined ? preset : nextFilters.preset;

    if (nextSegment) nextParams.set('segment', nextSegment);
    if (nextCategory) nextParams.set('category', nextCategory);
    if (nextPreset) nextParams.set('preset', nextPreset);

    const query = nextParams.toString();
    navigate(query ? `/catalog?${query}` : '/catalog');
  }

  const baseProducts = useMemo(() => {
    let nextProducts = products;

    if (segmentParam === 'nu' || segmentParam === 'nam' || segmentParam === 'phukien') {
      nextProducts = nextProducts.filter((product) => product.segment === segmentParam);
    }

    if (preset === 'sale') {
      nextProducts = nextProducts.filter((p) => p.originalPrice > 0 && p.price <= p.originalPrice * 0.85);
    }

    if (preset === 'nearby') {
      // placeholder: no vendor->product mapping in demo dataset
      nextProducts = nextProducts;
    }

    return nextProducts;
  }, [preset, segmentParam]);

  const availableCategories = useMemo(() => {
    const uniqueCategories = Array.from(new Set(baseProducts.map((product) => product.category)));
    return uniqueCategories.slice(0, 12);
  }, [baseProducts]);

  const visibleProducts = useMemo(() => {
    if (!categoryParam || categoryParam === 'Tất cả') return baseProducts;
    return baseProducts.filter((product) => product.category === categoryParam);
  }, [baseProducts, categoryParam]);

  const categoryFilterLabel = segmentParam === 'nu'
    ? 'Loại dành cho nữ'
    : segmentParam === 'nam'
      ? 'Loại dành cho nam'
      : segmentParam === 'phukien'
        ? 'Loại phụ kiện'
        : 'Lọc theo loại sản phẩm';

  return (
    <div className="page-stack catalog-page">
      <SectionHeading
        eyebrow="Catalog"
        title="Danh sách sản phẩm"
        description="Dùng filter ở header phía trên để vào đúng phân khu, bên dưới chỉ còn lọc theo loại sản phẩm trong phân khu đó."
      />

      <div className="filter-row filter-row-secondary">
        <span className="filter-row-label">{categoryFilterLabel}</span>
        <button
          className={!categoryParam || categoryParam === 'Tất cả' ? 'filter-pill active' : 'filter-pill'}
          onClick={() => navigateWithFilters({ category: null })}
        >
          Tất cả loại
        </button>
        {availableCategories.map((category) => (
          <button
            key={category}
            className={categoryParam === category ? 'filter-pill active' : 'filter-pill'}
            onClick={() => navigateWithFilters({ category })}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="product-grid">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}