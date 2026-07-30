const API_BASE_URL =
  String(
    import.meta.env.VITE_API_BASE_URL ||
    'http://localhost:5000/api/v1'
  ).replace(/\/+$/, '');

export interface ApiErrorResponse {
  success?: false;

  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };

  message?: string;
}

export class ApiError extends Error {
  status: number;
  code: string;
  details: unknown;

  constructor({
    message,
    status,
    code = 'API_ERROR',
    details = null
  }: {
    message: string;
    status: number;
    code?: string;
    details?: unknown;
  }) {
    super(message);

    this.name =
      'ApiError';

    this.status =
      status;

    this.code =
      code;

    this.details =
      details;
  }
}

export function getAccessToken():
string | null {
  return localStorage.getItem(
    'authToken'
  );
}

export function setAccessToken(
  token: string
): void {
  localStorage.setItem(
    'authToken',
    token
  );
}

export function clearAccessToken():
void {
  localStorage.removeItem(
    'authToken'
  );
}

async function parseResponseBody(
  response: Response
): Promise<unknown> {
  const contentType =
    response.headers.get(
      'content-type'
    ) || '';

  if (
    contentType.includes(
      'application/json'
    )
  ) {
    return response.json();
  }

  const text =
    await response.text();

  return text || null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers =
    new Headers(
      options.headers
    );

  const token =
    getAccessToken();

  if (
    options.body &&
    !headers.has('Content-Type')
  ) {
    headers.set(
      'Content-Type',
      'application/json'
    );
  }

  if (
    token &&
    !headers.has('Authorization')
  ) {
    headers.set(
      'Authorization',
      `Bearer ${token}`
    );
  }

  let response: Response;

  try {
    response =
      await fetch(
        `${API_BASE_URL}${path}`,
        {
          ...options,
          headers
        }
      );
  }
  catch {
    throw new ApiError({
      status: 0,
      code:
        'NETWORK_ERROR',
      message:
        'Không thể kết nối đến máy chủ. Vui lòng kiểm tra backend.'
    });
  }

  const body =
    await parseResponseBody(
      response
    );

  if (!response.ok) {
    const errorBody =
      body as
        ApiErrorResponse |
        null;

    throw new ApiError({
      status:
        response.status,

      code:
        errorBody?.error?.code ||
        'API_ERROR',

      message:
        errorBody?.error?.message ||
        errorBody?.message ||
        'Yêu cầu không thành công.',

      details:
        errorBody?.error?.details ??
        null
    });
  }

  return body as T;
}
