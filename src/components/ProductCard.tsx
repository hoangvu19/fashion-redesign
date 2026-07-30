import { Link } from 'react-router-dom';
import { Heart, Sparkles, Star } from 'lucide-react';
import type { Product } from '../data/catalog';
import { useFavorites } from '../contexts/FavoritesContext';
import { useToast } from '../contexts/ToastContext';

type Props = {
  product: Product;
};

function formatPrice(value: number) {
  return new Intl.NumberFormat('vi-VN').format(value);
}

export function ProductCard({ product }: Props) {
  const { toggleFavorite, isFavorite } = useFavorites();
  const { showToast } = useToast();
  const badgeClass = product.badge === 'Sale' ? 'product-badge product-badge-sale' : product.badge === 'Bán chạy' ? 'product-badge product-badge-hot' : 'product-badge product-badge-new';
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img src={product.image} alt={product.name} className="product-image" />
        <span className={badgeClass}>
          <Sparkles size={14} />
          {product.badge}
        </span>
        <button
          className={["icon-button", isFavorite(product.id) ? 'active' : ''].join(' ')}
          aria-label="Yêu thích"
          onClick={async () => {
            const nowFav = !isFavorite(product.id);
            try {
              await toggleFavorite(product.id);
              showToast(nowFav ? 'Đã thêm sản phẩm vào Yêu thích' : 'Đã xoá sản phẩm khỏi Yêu thích');
            } catch (caught) {
              showToast(caught instanceof Error ? caught.message : 'Không thể cập nhật Yêu thích');
            }
          }}
        >
          <Heart size={16} />
        </button>
      </div>

      <div className="product-body">
        <p className="product-category">{product.category}</p>
        <h3>{product.name}</h3>
        <p className="product-description">{product.description}</p>

        <div className="product-meta">
          <span>
            <Star size={14} /> {product.rating}
          </span>
          <span>{product.sold}+ đã bán</span>
        </div>

        <div className="product-pricing">
          <strong>{formatPrice(product.price)}đ</strong>
          <span>{formatPrice(product.originalPrice)}đ</span>
        </div>

        <Link to={`/product/${product.id}`} className="primary-button">
          Xem chi tiết
        </Link>
      </div>
    </article>
  );
}
