import { CORRELATION_HEADER } from './correlation';

/** Server-side client for the booking API. API_URL never reaches the browser. */

export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

type Options = RequestInit & { token?: string; correlationId?: string };

export async function apiFetch<T>(path: string, { token, correlationId, ...init }: Options = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set('content-type', 'application/json');
  if (token) headers.set('authorization', `Bearer ${token}`);
  if (correlationId) headers.set(CORRELATION_HEADER, correlationId);

  let res: Response;
  try {
    res = await fetch(`${process.env.API_URL}/api/v1${path}`, { ...init, headers });
  } catch {
    throw new ApiError(503, 'API_UNREACHABLE', 'The booking service is not responding. Try again in a moment.');
  }

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      res.status,
      body?.error?.code ?? 'API_ERROR',
      body?.error?.message ?? body?.message ?? 'The booking service returned an unexpected response.',
    );
  }
  return body as T;
}
