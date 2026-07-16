import { API_URL } from './config';
import { clearTokens, getAccessToken, getRefreshToken, notifySessionExpired, setTokens } from './session';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  formData?: FormData;
  /** Set false for endpoints that don't take a bearer token (login, refresh). */
  auth?: boolean;
};

async function rawRequest(path: string, options: RequestOptions, accessTokenOverride?: string | null): Promise<Response> {
  const headers: Record<string, string> = {};
  let body: BodyInit | undefined;

  if (options.formData) {
    body = options.formData; // fetch sets the multipart boundary itself — don't set Content-Type manually
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }

  if (options.auth !== false) {
    const token = accessTokenOverride !== undefined ? accessTokenOverride : getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  return fetch(`${API_URL}${path}`, { method: options.method ?? 'GET', headers, body });
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  const response = await rawRequest(
    '/auth/refresh',
    { method: 'POST', body: { refreshToken }, auth: false }
  );
  if (!response.ok) return null;

  const data = await response.json();
  await setTokens({ token: data.token, refreshToken: data.refreshToken });
  return data.token as string;
}

/** Fetch wrapper with auth-header injection and a single refresh-and-retry on 401. */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response = await rawRequest(path, options);

  if (response.status === 401 && options.auth !== false) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      response = await rawRequest(path, options, newToken);
    } else {
      await clearTokens();
      notifySessionExpired();
      throw new ApiError(401, 'Session expired');
    }
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new ApiError(response.status, detail || response.statusText);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
