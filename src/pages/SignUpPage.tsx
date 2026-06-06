import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { ImageWithFallback } from '../components/ImageWithFallback';

export function SignUpPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  function handleSignUp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Mật khẩu không khớp. Vui lòng kiểm tra lại.');
      return;
    }

    localStorage.setItem('authToken', 'mock-token');
    window.location.href = '/';
  }

  return (
    <div className="auth-page">
      <section className="auth-card-grid">
        <div className="auth-left-panel">
          <ImageWithFallback
            src="https://plus.unsplash.com/premium_photo-1669824377759-a5c2760ffec5?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            fallbackSrc="https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=900&v=5-3"
            alt="Fashion model"
            className="auth-image"
          />
          <div className="auth-left-copy">
            <h2>FASHION THAT DEFINES YOU</h2>
            <p>Discover the latest trends and elevate your style.</p>
          </div>
        </div>

        <div className="auth-right-panel">
          <div className="auth-form-panel">
            <div className="auth-header auth-header-center">
              <h1>Đăng ký</h1>
              <p className="auth-description">
                Tham gia ngay để lưu sản phẩm yêu thích và nhận thông báo ưu đãi nhanh chóng.
              </p>
            </div>

            <form className="auth-form" onSubmit={handleSignUp}>
              <div className="auth-field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="password">Mật khẩu</label>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="confirmPassword">Xác nhận mật khẩu</label>
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Nhập lại mật khẩu"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              {error ? <p className="auth-note auth-note-error">{error}</p> : null}

              <button className="primary-button auth-submit" type="submit">Đăng ký</button>
            </form>

            <p className="auth-footer">
              Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default SignUpPage;
