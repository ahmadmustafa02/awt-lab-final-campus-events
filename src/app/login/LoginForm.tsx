'use client';

import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';

/** Only follow callback URLs that stay on this site. */
function safePath(url: string | null): string {
  if (!url) return '/dashboard';
  const target = new URL(url, window.location.origin);
  return target.origin === window.location.origin ? target.pathname + target.search : '/dashboard';
}

export function LoginForm() {
  const params = useSearchParams();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const needsStaff = params.get('reason') === 'staff';

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const username = String(form.get('username')).trim();
    const password = String(form.get('password'));
    if (!username || !password) {
      setError('Enter your username and password.');
      return;
    }
    setError('');
    setPending(true);
    const result = await signIn('credentials', { username, password, redirect: false })
      .catch(() => ({ error: 'network', code: 'service_unavailable' }));
    if (result?.error) {
      setError(result.code === 'service_unavailable'
        ? 'The booking service is not responding. Try again in a moment.'
        : 'Username or password is incorrect.');
      setPending(false);
      return;
    }
    // A full page load, not router.push: the router may have prefetched /dashboard while
    // logged out and would replay that cached redirect to this page.
    window.location.assign(safePath(params.get('callbackUrl')));
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
      {needsStaff && (
        <p className="notice bg-amber-soft text-amber-ink">That page is for staff. Log in with a staff account to open it.</p>
      )}
      <div>
        <label htmlFor="username" className="field-label">Username</label>
        <input id="username" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} className="field" />
      </div>
      <div>
        <label htmlFor="password" className="field-label">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" className="field" />
      </div>
      {error && <p role="alert" className="notice notice-error">{error}</p>}
      <button disabled={pending} className="button w-full">{pending ? 'Logging in…' : 'Log in'}</button>
    </form>
  );
}
