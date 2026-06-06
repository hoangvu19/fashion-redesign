import { useState } from 'react';

export function SignUpPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    // Placeholder: integrate with backend auth
    localStorage.setItem('authToken', 'mock-token');
    window.location.href = '/';
  }

  return (
    <div className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">Đăng ký</p>
        <h1>Tạo tài khoản để lưu yêu thích và lịch sử mua hàng.</h1>
        <form className="auth-form" onSubmit={handleSignUp}>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email" required />
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Mật khẩu" required />
          <button className="primary-button full-width" type="submit">Đăng ký</button>
        </form>
        <div style={{ marginTop: 8, textAlign: 'center' }}>
          <small>Hoặc đăng nhập nếu đã có tài khoản.</small>
        </div>
      </section>
    </div>
  );
}

export default SignUpPage;
