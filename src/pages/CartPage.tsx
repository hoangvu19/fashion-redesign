import { products } from '../data/catalog';

function formatPrice(value: number) {
  return new Intl.NumberFormat('vi-VN').format(value);
}

export function CartPage() {
  const selected = products.slice(0, 2);

  const total = selected.reduce((sum, product) => sum + product.price, 0);

  return (
    <div className="cart-page">
      <div className="cart-list">
        <h1>Giỏ hàng</h1>
        {selected.map((product) => (
          <article key={product.id} className="cart-item">
            <img src={product.image} alt={product.name} />
            <div>
              <h3>{product.name}</h3>
              <p>{product.category}</p>
            </div>
            <strong>{formatPrice(product.price)}đ</strong>
          </article>
        ))}
      </div>

      <aside className="cart-summary">
        <h2>Tóm tắt đơn hàng</h2>
        <div>
          <span>Tạm tính</span>
          <strong>{formatPrice(total)}đ</strong>
        </div>
        <div>
          <span>Vận chuyển</span>
          <strong>Miễn phí</strong>
        </div>
        <button className="primary-button full-width">Thanh toán</button>
      </aside>
    </div>
  );
}