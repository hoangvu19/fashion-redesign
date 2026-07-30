import {
  apiRequest
} from './apiClient';

export interface RegisterInput {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
}

export interface RegisterResult {
  message: string;
  email: string;
  expiresInMinutes: number | null;
  requiresEmailVerification: boolean;
}

export interface VerifyEmailInput {
  email: string;
  otp: string;
}

export interface ResetPasswordInput {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

interface MessageResponseData {
  message?: string;
  email?: string;
  expiresInMinutes?: number;
  requiresEmailVerification?: boolean;
}

interface MessageApiResponse {
  success: true;
  data: MessageResponseData;
}

export async function registerAccount(
  input: RegisterInput
): Promise<RegisterResult> {
  const response =
    await apiRequest<MessageApiResponse>(
      '/auth/register',
      {
        method:
          'POST',

        body:
          JSON.stringify(input)
      }
    );

  return {
    message:
      response.data.message ||
      'Đăng ký thành công. Mã OTP đã được gửi đến email của bạn.',

    email:
      response.data.email ||
      input.email,

    expiresInMinutes:
      response.data.expiresInMinutes ??
      null,

    requiresEmailVerification:
      response.data
        .requiresEmailVerification ??
      true
  };
}

export async function verifyRegistrationEmail(
  input: VerifyEmailInput
): Promise<string> {
  const response =
    await apiRequest<MessageApiResponse>(
      '/auth/verify-email',
      {
        method:
          'POST',

        body:
          JSON.stringify(input)
      }
    );

  return (
    response.data.message ||
    'Xác thực email thành công.'
  );
}

export async function requestPasswordReset(
  email: string
): Promise<{
  message: string;
  expiresInMinutes: number | null;
}> {
  const response =
    await apiRequest<MessageApiResponse>(
      '/auth/forgot-password',
      {
        method:
          'POST',

        body:
          JSON.stringify({
            email
          })
      }
    );

  return {
    message:
      response.data.message ||
      'Nếu email tồn tại, mã OTP sẽ được gửi trong vài phút.',

    expiresInMinutes:
      response.data.expiresInMinutes ??
      null
  };
}

export async function resetPassword(
  input: ResetPasswordInput
): Promise<string> {
  const response =
    await apiRequest<MessageApiResponse>(
      '/auth/reset-password',
      {
        method:
          'POST',

        body:
          JSON.stringify(input)
      }
    );

  return (
    response.data.message ||
    'Đặt lại mật khẩu thành công.'
  );
}