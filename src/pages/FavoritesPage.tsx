import { Link } from 'react-router-dom';
import { Heart, Sparkles, Star } from 'lucide-react';
import { useFavorites } from '../contexts/FavoritesContext';
import { useToast } from '../contexts/ToastContext';
import { products } from '../data/catalog';
import { SectionHeading } from '../components/SectionHeading';

function formatPrice(value: number) {
  return new Intl.NumberFormat('vi-VN').format(value);
}

export function FavoritesPage() {
  const { favorites, removeFavorite } = useFavorites();
  const { showToast } = useToast();

  const favProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <div className="page-stack">
      <section className="content-section favorites-page">
        <SectionHeading
          eyebrow="Yêu thích"
          title="Sản phẩm yêu thích"
          description="Danh sách này dùng chung layout với catalog để không bị che bởi header và giữ nhịp khoảng trống ổn định."
        />

        {favProducts.length === 0 ? (
          <div className="empty-state favorites-empty-state">
            <p>Bạn chưa có sản phẩm yêu thích nào.</p>
            <Link to="/catalog" className="primary-button">
              Duyệt sản phẩm
            </Link>
          </div>
        ) : (
          <div className="favorites-grid">
            {favProducts.map((p) => (
              <article key={p.id} className="favorites-card">
                <div className="favorites-card-image-wrap">
                  <img src={p.image} alt={p.name} className="favorites-card-image" />
                  <span className="favorites-card-badge">
                    <Sparkles size={14} />
                    {p.badge}
                  </span>
                </div>

                <div className="favorites-card-body">
                  <div className="favorites-card-top">
                    <p className="product-category">{p.category}</p>
                    <span className="favorites-card-favorite-indicator">
                      <Heart size={14} />
                      Đã lưu
                    </span>
                  </div>

                  <h3>{p.name}</h3>
                  <p className="favorites-card-description">{p.description}</p>

                  <div className="favorites-card-meta">
                    <span>
                      <Star size={14} /> {p.rating}
                    </span>
                    <span>{p.sold}+ đã bán</span>
                  </div>

                  <div className="favorites-card-footer">
                    <div className="favorites-card-pricing">
                      <strong>{formatPrice(p.price)}đ</strong>
                      <span>{formatPrice(p.originalPrice)}đ</span>
                    </div>

                    <div className="favorites-card-actions">
                      <Link to={`/product/${p.id}`} className="secondary-button favorites-card-link">
                        Xem chi tiết
                      </Link>
                      <button
                        type="button"
                        className="favorites-card-remove"
                        aria-label={`Xoá ${p.name} khỏi yêu thích`}
                        onClick={() => {
                          removeFavorite(p.id);
                          showToast('Đã xoá sản phẩm khỏi Yêu thích');
                        }}
                      >
                        <Heart size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default FavoritesPage;
