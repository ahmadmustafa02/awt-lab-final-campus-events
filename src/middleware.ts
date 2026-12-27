import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { CORRELATION_HEADER, resolveCorrelationId } from '@/lib/correlation';
import { logger } from '@/lib/logger';

/** Where to send this visitor instead, or null if they may continue. */
function loginRedirect(pathname: string, search: string, role: string | undefined): string | null {
  const isStaffArea = pathname === '/staff' || pathname.startsWith('/staff/');
  const isDashboard = pathname === '/dashboard' || pathname.startsWith('/dashboard/');
  if (!isStaffArea && !isDashboard) return null;

  const params = new URLSearchParams({ callbackUrl: pathname + search });
  if (!role) return `/login?${params}`;
  if (isStaffArea && role !== 'staff') {
    params.set('reason', 'staff');
    return `/login?${params}`;
  }
  return null;
}

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const correlationId = resolveCorrelationId(req.headers.get(CORRELATION_HEADER));
  const log = logger.child({ correlationId });
  log.info({ method: req.method, path: pathname }, 'request received');

  const target = loginRedirect(pathname, search, req.auth?.user.role);
  let res: NextResponse;
  if (target) {
    log.warn({ path: pathname, role: req.auth?.user.role ?? null }, 'access denied, redirecting to login');
    res = NextResponse.redirect(new URL(target, req.nextUrl));
  } else {
    const headers = new Headers(req.headers);
    headers.set(CORRELATION_HEADER, correlationId);
    res = NextResponse.next({ request: { headers } });
  }
  res.headers.set(CORRELATION_HEADER, correlationId);
  return res;
});

export const config = {
  runtime: 'nodejs', // pino needs Node.js
  matcher: ['/((?!_next/|icon.svg).*)'],
};
