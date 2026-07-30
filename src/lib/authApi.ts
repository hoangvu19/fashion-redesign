import {
  apiRequest,
  clearAccessToken,
  setAccessToken
} from './apiClient';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phoneNumber: string | null;
  avatarUrl: string | null;
  status: string;
}

export interface CurrentUser
  extends AuthUser {
  joinedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface LoginInput {
  email: string;
  password: string;
}

interface LoginApiResponse {
  success: true;

  data: {
    accessToken: string;
    tokenType: 'Bearer';
    user: AuthUser;
  };
}

interface CurrentUserApiResponse {
  success: true;
  data: CurrentUser;
}

export async function login(
  input: LoginInput
): Promise<AuthUser> {
  const response =
    await apiRequest<LoginApiResponse>(
      '/auth/login',
      {
        method:
          'POST',

        body:
          JSON.stringify(input)
      }
    );

  setAccessToken(
    response.data.accessToken
  );

  localStorage.setItem(
    'authUser',
    JSON.stringify(
      response.data.user
    )
  );

  return response.data.user;
}

export async function getCurrentUser():
Promise<CurrentUser> {
  try {
    const response =
      await apiRequest<CurrentUserApiResponse>(
        '/auth/me'
      );

    localStorage.setItem(
      'authUser',
      JSON.stringify(
        response.data
      )
    );

    return response.data;
  }
  catch (error) {
    /*
     * Token không hợp lệ hoặc hết hạn:
     * xóa trạng thái đăng nhập cũ.
     */
    clearAuthSession();

    throw error;
  }
}

export function getStoredUser():
AuthUser | null {
  const storedUser =
    localStorage.getItem(
      'authUser'
    );

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(
      storedUser
    ) as AuthUser;
  }
  catch {
    localStorage.removeItem(
      'authUser'
    );

    return null;
  }
}

export function clearAuthSession():
void {
  clearAccessToken();

  localStorage.removeItem(
    'authUser'
  );
}

export function logout(): void {
  clearAuthSession();
}
