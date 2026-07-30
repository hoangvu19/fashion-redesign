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
  registerAccount,
  verifyRegistrationEmail
} from '../lib/accountApi';

import {
  ApiError
} from '../lib/apiClient';

type SignUpStep =
  | 'register'
  | 'verify'
  | 'success';

export function SignUpPage() {
  const [
    step,
    setStep
  ] = useState<SignUpStep>(
    'register'
  );

  const [
    fullName,
    setFullName
  ] = useState('');

  const [
    email,
    setEmail
  ] = useState('');

  const [
    phoneNumber,
    setPhoneNumber
  ] = useState('');

  const [
    password,
    setPassword
  ] = useState('');

  const [
    confirmPassword,
    setConfirmPassword
  ] = useState('');

  const [
    otp,
    setOtp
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

  async function handleSignUp(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError('');
    setMessage('');

    if (
      fullName.trim().length < 2
    ) {
      setError(
        'Họ và tên phải có ít nhất 2 ký tự.'
      );

      return;
    }

    if (!phoneNumber.trim()) {
      setError(
        'Vui lòng nhập số điện thoại.'
      );

      return;
    }

    if (password.length < 8) {
      setError(
        'Mật khẩu phải có ít nhất 8 ký tự.'
      );

      return;
    }

    if (
      password !==
      confirmPassword
    ) {
      setError(
        'Xác nhận mật khẩu không khớp.'
      );

      return;
    }

    setIsSubmitting(true);

    try {
      const result =
        await registerAccount({
          fullName:
            fullName.trim(),

          email:
            email.trim(),

          phoneNumber:
            phoneNumber.trim(),

          password,
          confirmPassword
        });

      setEmail(
        result.email
      );

      setMessage(
        result.message
      );

      if (
        result.requiresEmailVerification
      ) {
        setStep(
          'verify'
        );
      }
      else {
        setStep(
          'success'
        );
      }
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
          'Không thể đăng ký tài khoản. Vui lòng thử lại.'
        );
      }
    }
    finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifyOtp(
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

    setIsSubmitting(true);

    try {
      const resultMessage =
        await verifyRegistrationEmail({
          email:
            email.trim(),

          otp:
            otp.trim()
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
          'Không thể xác thực OTP. Vui lòng thử lại.'
        );
      }
    }
    finally {
      setIsSubmitting(false);
    }
  }

  function startAnotherRegistration() {
    setStep(
      'register'
    );

    setFullName('');
    setEmail('');
    setPhoneNumber('');
    setPassword('');
    setConfirmPassword('');
    setOtp('');
    setMessage('');
    setError('');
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
                {step === 'register'
                  ? 'Đăng ký'
                  : step === 'verify'
                    ? 'Xác thực email'
                    : 'Đăng ký thành công'
                }
              </h1>

              <p className="auth-description">
                {step === 'register'
                  ? 'Tạo tài khoản ZanyShop để mua sắm và lưu sản phẩm yêu thích.'
                  : step === 'verify'
                    ? 'Nhập mã OTP gồm 6 chữ số đã được gửi đến email của bạn.'
                    : 'Email đã được xác thực. Bạn có thể đăng nhập ngay.'
                }
              </p>
            </div>

            {step === 'register' && (
              <form
                className="auth-form"
                onSubmit={handleSignUp}
              >
                <div className="auth-field">
                  <label htmlFor="fullName">
                    Họ và tên
                  </label>

                  <input
                    id="fullName"
                    type="text"
                    placeholder="Nguyễn Văn An"
                    value={fullName}
                    onChange={event =>
                      setFullName(
                        event.target.value
                      )
                    }
                    disabled={isSubmitting}
                    autoComplete="name"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>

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

                <div className="auth-field">
                  <label htmlFor="phoneNumber">
                    Số điện thoại
                  </label>

                  <input
                    id="phoneNumber"
                    type="tel"
                    inputMode="tel"
                    placeholder="0901234567"
                    value={phoneNumber}
                    onChange={event =>
                      setPhoneNumber(
                        event.target.value
                      )
                    }
                    disabled={isSubmitting}
                    autoComplete="tel"
                    maxLength={20}
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="password">
                    Mật khẩu
                  </label>

                  <input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={event =>
                      setPassword(
                        event.target.value
                      )
                    }
                    disabled={isSubmitting}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <small className="auth-field-hint">
                    Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.
                  </small>
                </div>

                <div className="auth-field">
                  <label htmlFor="confirmPassword">
                    Xác nhận mật khẩu
                  </label>

                  <input
                    id="confirmPassword"
                    type="password"
                    placeholder="Nhập lại mật khẩu"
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
                    ? 'ĐANG ĐĂNG KÝ...'
                    : 'ĐĂNG KÝ'
                  }
                </button>
              </form>
            )}

            {step === 'verify' && (
              <form
                className="auth-form"
                onSubmit={handleVerifyOtp}
              >
                {message ? (
                  <p className="auth-note">
                    {message}
                  </p>
                ) : null}

                <div className="auth-field">
                  <label htmlFor="verificationEmail">
                    Email xác thực
                  </label>

                  <input
                    id="verificationEmail"
                    type="email"
                    value={email}
                    disabled
                    readOnly
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="verificationOtp">
                    Mã OTP
                  </label>

                  <input
                    id="verificationOtp"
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
                    ? 'ĐANG XÁC THỰC...'
                    : 'XÁC THỰC OTP'
                  }
                </button>

                <button
                  className="text-link auth-inline-action"
                  type="button"
                  disabled={isSubmitting}
                  onClick={startAnotherRegistration}
                >
                  Đăng ký bằng email khác
                </button>
              </form>
            )}

            {step === 'success' && (
              <div className="auth-form">
                <p className="auth-note auth-note-success">
                  {message ||
                    'Tài khoản đã được xác thực thành công.'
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

            {step === 'register' && (
              <p className="auth-footer">
                Đã có tài khoản?{' '}

                <Link to="/login">
                  Đăng nhập
                </Link>
              </p>
            )}

            {step === 'verify' && (
              <p className="auth-footer">
                Mã OTP có hiệu lực trong thời gian giới hạn.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default SignUpPage;