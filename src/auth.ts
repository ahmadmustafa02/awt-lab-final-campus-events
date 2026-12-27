import NextAuth, { CredentialsSignin, type DefaultSession } from 'next-auth';
import type {} from 'next-auth/jwt';
import Credentials from 'next-auth/providers/credentials';
import { ApiError, apiFetch } from '@/lib/api';
import { CORRELATION_HEADER } from '@/lib/correlation';
import type { Role } from '@/lib/types';

declare module 'next-auth' {
  interface User { role: Role; accessToken: string }
  interface Session { user: { id: string; role: Role } & DefaultSession['user'] }
}
declare module 'next-auth/jwt' {
  interface JWT { role?: Role; accessToken?: string; accessTokenExpires?: number }
}

const SESSION_SECONDS = 8 * 60 * 60; // the API's access token lasts 8 hours

class ServiceUnavailable extends CredentialsSignin {
  code = 'service_unavailable';
}

type LoginResponse = { accessToken: string; user: { id: string; name: string; role: Role } };

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt', maxAge: SESSION_SECONDS },
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      async authorize({ username, password }, request) {
        try {
          const { accessToken, user } = await apiFetch<LoginResponse>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
            cache: 'no-store',
            correlationId: request.headers.get(CORRELATION_HEADER) ?? undefined,
          });
          return { id: user.id, name: user.name, role: user.role, accessToken };
        } catch (err) {
          if (err instanceof ApiError && err.status < 500) return null; // wrong username or password
          throw new ServiceUnavailable();
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        return { ...token, role: user.role, accessToken: user.accessToken, accessTokenExpires: Date.now() + SESSION_SECONDS * 1000 };
      }
      // Returning null ends the session once the API would reject the token anyway.
      return Date.now() < (token.accessTokenExpires ?? 0) ? token : null;
    },
    session({ session, token }) {
      session.user.id = token.sub!;
      session.user.role = token.role!;
      return session;
    },
  },
});
