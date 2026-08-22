export interface ApiError {
  error: string;
  message?: string;
  details?: any;
}

export class APIError extends Error {
  public status: number;
  public data: ApiError;

  constructor(status: number, data: ApiError) {
    super(data.message || data.error || 'An API error occurred');
    this.status = status;
    this.data = data;
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include', // CRITICAL for HttpOnly cookies
  };

  let baseUrl = import.meta.env.VITE_API_URL || '/api';
  if (baseUrl !== '/api' && !baseUrl.endsWith('/api')) {
    baseUrl = baseUrl.replace(/\/$/, '') + '/api';
  }
  const response = await fetch(`${baseUrl}${endpoint}`, config);
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new APIError(response.status, data || { error: 'Unknown Error' });
  }

  // Expecting { success: true, data: { ... } } or { success: true, message: "..." }
  return data?.data || data || {};
}

export const apiClient = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),
  post: <T>(endpoint: string, body: any) => request<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(endpoint: string, body: any) => request<T>(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
};
