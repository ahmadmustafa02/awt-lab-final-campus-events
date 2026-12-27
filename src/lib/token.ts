import { cookies, headers } from 'next/headers';
import { getToken } from 'next-auth/jwt';
import { ApiError } from './api';

/**
 * Reads the API access token from the encrypted session cookie. It is deliberately not
 * part of the session object, because /api/auth/session sends that object to the browser.
 */
export async function requireAccessToken(): Promise<string> {
  const secureCookie = (await cookies()).has('__Secure-authjs.session-token');
  const token = await getToken({
    req: { headers: await headers() },
    secret: process.env.AUTH_SECRET,
    secureCookie,
  });
  if (!token?.accessToken || Date.now() >= (token.accessTokenExpires ?? 0)) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Your session has expired. Log in again.');
  }
  return token.accessToken;
}
