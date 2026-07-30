import { Link } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import { useFavorites } from '../contexts/FavoritesContext';
import { useToast } from '../contexts/ToastContext';
import { SectionHeading } from '../components/SectionHeading';

export function FavoritesPage() {
  const {
    favoriteProducts,
    removeFavorite,
    loading,
    error
  } = useFavorites();
  const { showToast } = useToast();

  return (
    <div className="page-stack">
      <section className="content-section favorites-page">
        <SectionHeading
          eyebrow="Yêu thích"
          title="Sản phẩm yêu thích"
          description="Danh sách được đồng bộ với tài khoản của bạn."
        />

        {loading ? (
          <div className="empty-state">Đang tải danh sách yêu thích...</div>
        ) : error ? (
          <div className="empty-state">{error}</div>
        ) : favoriteProducts.length === 0 ? (
          <div className="empty-state favorites-empty-state">
            <p>Bạn chưa có sản phẩm yêu thích nào.</p>
            <Link to="/catalog" className="primary-button">Duyệt sản phẩm</Link>
          </div>
        ) : (
          <div className="favorites-grid">
            {favoriteProducts.map((product) => (
              <article key={product.id} className="favorites-card">
                <div className="favorites-card-image-wrap">
                  {product.image && (
                    <img src={product.image} alt={product.name} className="favorites-card-image" />
                  )}
                </div>
                <div className="favorites-card-body">
                  <p className="product-category">{product.category}</p>
                  <h3>{product.name}</h3>
                  {product.description && <p>{product.description}</p>}
                  <div className="favorites-card-meta">
                    {product.rating > 0 && <span><Star size={14} /> {product.rating}</span>}
                    <span>{product.sold} đã bán</span>
                  </div>
                  <div className="favorites-card-footer">
                    <strong>{product.price.toLocaleString('vi-VN')}đ</strong>
                    <div className="favorites-card-actions">
                      <Link to={`/product/${product.id}`} className="secondary-button">
                        Xem chi tiết
                      </Link>
                      <button
                        type="button"
                        className="favorites-card-remove"
                        onClick={async () => {
                          try {
                            await removeFavorite(product.id);
                            showToast('Đã xóa sản phẩm khỏi Yêu thích');
                          } catch (caught) {
                            showToast(caught instanceof Error ? caught.message : 'Không thể xóa yêu thích');
                          }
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
