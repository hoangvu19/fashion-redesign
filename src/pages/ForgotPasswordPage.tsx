import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { ImageWithFallback } from '../components/ImageWithFallback';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleReset(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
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
              <h1>Quên mật khẩu</h1>
              <p className="auth-description">
                Nhập email bạn đã dùng khi đăng ký, chúng tôi sẽ gửi hướng dẫn đặt lại mật khẩu ngay lập tức.
              </p>
            </div>

            <form className="auth-form" onSubmit={handleReset}>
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

              <button className="primary-button auth-submit" type="submit">Gửi liên kết đặt lại</button>
            </form>

            {submitted ? (
              <p className="auth-note">
                Nếu email tồn tại trong hệ thống, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu trong vài phút.
              </p>
            ) : null}

            <p className="auth-footer">
              Nhớ mật khẩu? <Link to="/login">Đăng nhập</Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ForgotPasswordPage;
