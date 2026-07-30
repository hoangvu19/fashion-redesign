import {
  useState
} from 'react';

import type {
  FormEvent
} from 'react';

import {
  Link
} from 'react-router-dom';

import {
  ImageWithFallback
} from '../components/ImageWithFallback';

import {
  requestPasswordReset,
  resetPassword
} from '../lib/accountApi';

import {
  ApiError
} from '../lib/apiClient';

type ResetStep =
  | 'request'
  | 'reset'
  | 'success';

export function ForgotPasswordPage() {
  const [
    step,
    setStep
  ] = useState<ResetStep>(
    'request'
  );

  const [
    email,
    setEmail
  ] = useState('');

  const [
    otp,
    setOtp
  ] = useState('');

  const [
    newPassword,
    setNewPassword
  ] = useState('');

  const [
    confirmPassword,
    setConfirmPassword
  ] = useState('');

  const [
    message,
    setMessage
  ] = useState('');

  const [
    error,
    setError
  ] = useState('');

  const [
    isSubmitting,
    setIsSubmitting
  ] = useState(false);

  async function handleRequestOtp(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError('');
    setMessage('');
    setIsSubmitting(true);

    try {
      const result =
        await requestPasswordReset(
          email.trim()
        );

      setMessage(
        result.message
      );

      setStep(
        'reset'
      );
    }
    catch (requestError) {
      if (
        requestError instanceof
        ApiError
      ) {
        setError(
          requestError.message
        );
      }
      else {
        setError(
          'Không thể gửi OTP. Vui lòng thử lại.'
        );
      }
    }
    finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetPassword(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError('');

    if (
      !/^\d{6}$/.test(
        otp.trim()
      )
    ) {
      setError(
        'Mã OTP phải gồm đúng 6 chữ số.'
      );

      return;
    }

    if (
      newPassword.length < 8
    ) {
      setError(
        'Mật khẩu mới phải có ít nhất 8 ký tự.'
      );

      return;
    }

    if (
      newPassword !==
      confirmPassword
    ) {
      setError(
        'Xác nhận mật khẩu mới không khớp.'
      );

      return;
    }

    setIsSubmitting(true);

    try {
      const resultMessage =
        await resetPassword({
          email:
            email.trim(),

          otp:
            otp.trim(),

          newPassword,
          confirmPassword
        });

      setMessage(
        resultMessage
      );

      setStep(
        'success'
      );
    }
    catch (requestError) {
      if (
        requestError instanceof
        ApiError
      ) {
        setError(
          requestError.message
        );
      }
      else {
        setError(
          'Không thể đặt lại mật khẩu. Vui lòng thử lại.'
        );
      }
    }
    finally {
      setIsSubmitting(false);
    }
  }

  async function handleResendOtp() {
    if (isSubmitting) {
      return;
    }

    setError('');
    setMessage('');
    setIsSubmitting(true);

    try {
      const result =
        await requestPasswordReset(
          email.trim()
        );

      setMessage(
        result.message
      );

      setOtp('');
    }
    catch (requestError) {
      if (
        requestError instanceof
        ApiError
      ) {
        setError(
          requestError.message
        );
      }
      else {
        setError(
          'Không thể gửi lại OTP.'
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
                {step === 'success'
                  ? 'Đổi mật khẩu thành công'
                  : 'Quên mật khẩu'
                }
              </h1>

              <p className="auth-description">
                {step === 'request'
                  ? 'Nhập email đã đăng ký để nhận mã OTP đặt lại mật khẩu.'
                  : step === 'reset'
                    ? 'Nhập mã OTP trong email và thiết lập mật khẩu mới.'
                    : 'Bạn có thể đăng nhập bằng mật khẩu mới.'
                }
              </p>
            </div>

            {step === 'request' && (
              <form
                className="auth-form"
                onSubmit={handleRequestOtp}
              >
                <div className="auth-field">
                  <label htmlFor="email">
                    Email
                  </label>

                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={event =>
                      setEmail(
                        event.target.value
                      )
                    }
                    disabled={isSubmitting}
                    autoComplete="email"
                    required
                  />
                </div>

                {error ? (
                  <p
                    className="auth-note auth-note-error"
                    role="alert"
                  >
                    {error}
                  </p>
                ) : null}

                <button
                  className="primary-button auth-submit"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? 'ĐANG GỬI OTP...'
                    : 'GỬI MÃ OTP'
                  }
                </button>
              </form>
            )}

            {step === 'reset' && (
              <form
                className="auth-form"
                onSubmit={handleResetPassword}
              >
                {message ? (
                  <p className="auth-note">
                    {message}
                  </p>
                ) : null}

                <div className="auth-field">
                  <label htmlFor="resetEmail">
                    Email
                  </label>

                  <input
                    id="resetEmail"
                    type="email"
                    value={email}
                    disabled
                    readOnly
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="otp">
                    Mã OTP
                  </label>

                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    placeholder="000000"
                    value={otp}
                    onChange={event =>
                      setOtp(
                        event.target.value
                          .replace(
                            /\D/g,
                            ''
                          )
                          .slice(
                            0,
                            6
                          )
                      )
                    }
                    disabled={isSubmitting}
                    autoComplete="one-time-code"
                    minLength={6}
                    maxLength={6}
                    required
                    autoFocus
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="newPassword">
                    Mật khẩu mới
                  </label>

                  <input
                    id="newPassword"
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={event =>
                      setNewPassword(
                        event.target.value
                      )
                    }
                    disabled={isSubmitting}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <small className="auth-field-hint">
                    Có chữ hoa, chữ thường, số và ký tự đặc biệt.
                  </small>
                </div>

                <div className="auth-field">
                  <label htmlFor="confirmPassword">
                    Xác nhận mật khẩu mới
                  </label>

                  <input
                    id="confirmPassword"
                    type="password"
                    placeholder="Nhập lại mật khẩu mới"
                    value={confirmPassword}
                    onChange={event =>
                      setConfirmPassword(
                        event.target.value
                      )
                    }
                    disabled={isSubmitting}
                    autoComplete="new-password"
                    required
                  />
                </div>

                {error ? (
                  <p
                    className="auth-note auth-note-error"
                    role="alert"
                  >
                    {error}
                  </p>
                ) : null}

                <button
                  className="primary-button auth-submit"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? 'ĐANG ĐẶT LẠI...'
                    : 'ĐẶT LẠI MẬT KHẨU'
                  }
                </button>

                <button
                  className="text-link auth-inline-action"
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    void handleResendOtp()
                  }
                >
                  Gửi lại OTP
                </button>

                <button
                  className="text-link auth-inline-action"
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setStep(
                      'request'
                    );

                    setOtp('');
                    setMessage('');
                    setError('');
                  }}
                >
                  Đổi email khác
                </button>
              </form>
            )}

            {step === 'success' && (
              <div className="auth-form">
                <p className="auth-note auth-note-success">
                  {message ||
                    'Mật khẩu đã được thay đổi thành công.'
                  }
                </p>

                <Link
                  to="/login"
                  className="primary-button auth-submit auth-submit-link"
                >
                  ĐĂNG NHẬP
                </Link>
              </div>
            )}

            {step !== 'success' && (
              <p className="auth-footer">
                Nhớ mật khẩu?{' '}

                <Link to="/login">
                  Đăng nhập
                </Link>
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default ForgotPasswordPage;