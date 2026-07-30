import '../styles/catalog-grid-fix.css';
import {
  useEffect,
  useMemo,
  useState
} from 'react';

import {
  useNavigate,
  useSearchParams
} from 'react-router-dom';

import {
  ProductCard
} from '../components/ProductCard';

import {
  SectionHeading
} from '../components/SectionHeading';

import {
  ApiError
} from '../lib/apiClient';

import {
  getCatalog,
  type CatalogResult
} from '../lib/catalogApi';

import type {
  ProductSegment
} from '../data/catalog';

const EMPTY: CatalogResult = {
  items: [],

  pagination: {
    page: 1,
    pageSize: 0,
    totalItems: 0,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false
  }
};

function parseSegment(
  value: string | null
): ProductSegment | null {
  return (
    value === 'nu' ||
    value === 'nam' ||
    value === 'phukien'
  )
    ? value
    : null;
}

export function CatalogPage() {
  const [
    searchParams
  ] = useSearchParams();

  const navigate =
    useNavigate();

  const segment =
    parseSegment(
      searchParams.get(
        'segment'
      )
    );

  const category =
    searchParams.get(
      'category'
    );

  const preset =
    searchParams.get(
      'preset'
    );

  const search =
    searchParams.get(
      'search'
    ) ||
    searchParams.get(
      'q'
    ) ||
    '';
  const requestedPage = Math.max(
    1,
    Number(searchParams.get('page')) || 1
  );

  const [
    catalog,
    setCatalog
  ] = useState<CatalogResult>(
    EMPTY
  );

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    error,
    setError
  ] = useState<string | null>(
    null
  );

  const [
    reloadKey,
    setReloadKey
  ] = useState(0);

  useEffect(() => {
    let active =
      true;

    setLoading(true);
    setError(null);

    getCatalog({
      page:
        requestedPage,

      pageSize:
        24,

      segment,

      search:
        search || null,

      sort:
        'newest'
    })
      .then(result => {
        if (active) {
          setCatalog(
            result
          );
        }
      })
      .catch(requestError => {
        if (!active) {
          return;
        }

        setCatalog(
          EMPTY
        );

        setError(
          requestError instanceof
          ApiError
            ? requestError.message
            : 'Không thể tải Catalog API.'
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active =
        false;
    };
  }, [
    segment,
    search,
    requestedPage,
    reloadKey
  ]);

  function setFilter(
    key:
      | 'category'
      | 'segment'
      | 'preset',

    value:
      string | null
  ) {
    const next =
      new URLSearchParams(
        searchParams
      );

    if (value) {
      next.set(
        key,
        value
      );
    }
    else {
      next.delete(
        key
      );
    }
    next.delete('page');

    navigate(
      next.size
        ? `/catalog?${next}`
        : '/catalog'
    );
  }

  const categories =
    useMemo(() => {
      const values =
        catalog.items.map(
          item =>
            item.category
        );

      if (category) {
        values.push(
          category
        );
      }

      return Array.from(
        new Set(values)
      )
        .filter(Boolean)
        .sort(
          (
            left,
            right
          ) =>
            left.localeCompare(
              right,
              'vi'
            )
        )
        .slice(
          0,
          18
        );
    }, [
      catalog.items,
      category
    ]);

  const products =
    useMemo(() => {
      let items =
        catalog.items;

      if (category) {
        items =
          items.filter(
            item =>
              item.category ===
              category
          );
      }

      if (
        preset === 'sale'
      ) {
        items =
          items.filter(
            item =>
              item.originalPrice >
              item.price
          );
      }

      return items;
    }, [
      catalog.items,
      category,
      preset
    ]);

  const filterLabel =
    segment === 'nu'
      ? 'Loại dành cho nữ'
      : segment === 'nam'
        ? 'Loại dành cho nam'
        : segment === 'phukien'
          ? 'Loại phụ kiện'
          : 'Lọc theo loại sản phẩm';

  return (
    <div className="page-stack catalog-page">
      <SectionHeading
        eyebrow="Catalog API"
        title="Danh sách sản phẩm"
        description={
          search
            ? `Kết quả tìm kiếm cho “${search}”.`
            : 'Sản phẩm được tải trực tiếp từ backend ZanyShop.'
        }
      />

      <div className="filter-row filter-row-secondary">
        <span className="filter-row-label">
          {filterLabel}
        </span>

        <button
          type="button"
          className={
            !category
              ? 'filter-pill active'
              : 'filter-pill'
          }
          onClick={() =>
            setFilter(
              'category',
              null
            )
          }
        >
          Tất cả loại
        </button>

        {categories.map(
          item => (
            <button
              type="button"
              key={item}
              className={
                category === item
                  ? 'filter-pill active'
                  : 'filter-pill'
              }
              onClick={() =>
                setFilter(
                  'category',
                  item
                )
              }
            >
              {item}
            </button>
          )
        )}
      </div>

      {loading ? (
        <div className="empty-state">
          Đang tải sản phẩm từ API...
        </div>
      ) : error ? (
        <div className="empty-state">
          <p>{error}</p>

          <button
            type="button"
            className="primary-button"
            onClick={() =>
              setReloadKey(
                value =>
                  value + 1
              )
            }
          >
            Tải lại
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          Không tìm thấy sản phẩm phù hợp.
        </div>
      ) : (
        <>
          <p className="maps-hint">
            Hiển thị {products.length} sản phẩm,
            {' '}API báo tổng {catalog.pagination.totalItems} sản phẩm.
          </p>

          <div className="product-grid catalog-product-grid">
            {products.map(
              product => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              )
            )}
          </div>
          {catalog.pagination.totalPages > 1 && (
            <div className="history-filter-row">
              <button
                type="button"
                className="secondary-button"
                disabled={!catalog.pagination.hasPreviousPage}
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.set('page', String(requestedPage - 1));
                  navigate(`/catalog?${next}`);
                }}
              >
                Trang trước
              </button>
              <span>
                Trang {catalog.pagination.page}/{catalog.pagination.totalPages}
              </span>
              <button
                type="button"
                className="secondary-button"
                disabled={!catalog.pagination.hasNextPage}
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.set('page', String(requestedPage + 1));
                  navigate(`/catalog?${next}`);
                }}
              >
                Trang sau
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default CatalogPage;
