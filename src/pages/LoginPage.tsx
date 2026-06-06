import { Link } from 'react-router-dom';
import { useState } from 'react';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    // placeholder auth
    localStorage.setItem('authToken', 'mock-token');
    window.location.href = '/';
  }

  return (
    <div className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">Đăng nhập</p>
        <h1>Vào tài khoản để xem lịch sử mua hàng và yêu thích.</h1>
        <form className="auth-form" onSubmit={handleLogin}>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email" required />
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Mật khẩu" required />
          <button className="primary-button full-width" type="submit">Đăng nhập</button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
          <small>Chưa có tài khoản?</small>
          <Link to="/signup" className="secondary-button" style={{ padding: '8px 12px' }}>Đăng ký</Link>
        </div>
      </section>
    </div>
  );
}

export default LoginPage;