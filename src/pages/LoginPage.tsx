import {
  FormEvent,
  useState
} from 'react';

import {
  Link
} from 'react-router-dom';

import {
  Eye,
  EyeOff
} from 'lucide-react';

import {
  ImageWithFallback
} from '../components/ImageWithFallback';

import {
  login
} from '../lib/authApi';

import {
  ApiError
} from '../lib/apiClient';

export function LoginPage() {
  const [
    showPassword,
    setShowPassword
  ] = useState(false);

  const [
    email,
    setEmail
  ] = useState('');

  const [
    password,
    setPassword
  ] = useState('');

  const [
    isSubmitting,
    setIsSubmitting
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage
  ] = useState('');

  async function handleLogin(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      await login({
        email:
          email.trim(),

        password
      });

      window.location.href =
        '/';
    }
    catch (error) {
      if (
        error instanceof ApiError
      ) {
        setErrorMessage(
          error.message
        );
      }
      else {
        setErrorMessage(
          'Đã xảy ra lỗi. Vui lòng thử lại.'
        );
      }
    }
    finally {
      setIsSubmitting(false);
    }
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
            <h2>
              FASHION THAT DEFINES YOU
            </h2>

            <p>
              Discover the latest trends and elevate your style.
            </p>
          </div>
        </div>

        <div className="auth-right-panel">
          <div className="auth-form-panel">
            <div className="auth-header auth-header-center">
              <h1>
                Welcome to Zany
              </h1>

              <p className="auth-description">
                Login to continue shopping
              </p>
            </div>

            <form
              className="auth-form"
              onSubmit={handleLogin}
            >
              {errorMessage && (
                <div
                  className="auth-error"
                  role="alert"
                >
                  {errorMessage}
                </div>
              )}

              <div className="auth-field">
                <label htmlFor="email">
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(event) =>
                    setEmail(
                      event.target.value
                    )
                  }
                  disabled={isSubmitting}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-field">
                <div className="auth-toggle">
                  <label htmlFor="password">
                    Password
                  </label>

                  <Link
                    to="/forgot-password"
                    className="text-link"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="auth-password-input">
                  <input
                    id="password"
                    type={
                      showPassword
                        ? 'text'
                        : 'password'
                    }
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) =>
                      setPassword(
                        event.target.value
                      )
                    }
                    disabled={isSubmitting}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() =>
                      setShowPassword(
                        value => !value
                      )
                    }
                    disabled={isSubmitting}
                    aria-label={
                      showPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                  >
                    {showPassword
                      ? <EyeOff size={20} />
                      : <Eye size={20} />
                    }
                  </button>
                </div>
              </div>

              <button
                className="primary-button auth-submit"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? 'SIGNING IN...'
                  : 'LOGIN'
                }
              </button>
            </form>

            <p className="auth-footer">
              Don&apos;t have an account?{' '}

              <Link to="/signup">
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
