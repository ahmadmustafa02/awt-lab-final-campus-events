import { NextResponse } from 'next/server';
import type { Logger } from 'pino';
import { ApiError } from './api';
import { getRequestContext } from './request-context';

type Handler = (req: Request, ctx: { correlationId: string; log: Logger }) => Promise<Response>;

/** Wraps a Route Handler: one completion log line per request, and API errors passed on as JSON. */
export function route(name: string, handler: Handler) {
  return async (req: Request) => {
    const ctx = await getRequestContext();
    const started = performance.now();
    let res: Response;
    try {
      res = await handler(req, ctx);
    } catch (err) {
      const known = err instanceof ApiError;
      if (!known) ctx.log.error({ err, route: name }, 'unhandled route error');
      res = NextResponse.json(
        { error: { code: known ? err.code : 'INTERNAL_ERROR', message: known ? err.message : 'Something went wrong. Try again.' } },
        { status: known ? err.status : 500 },
      );
    }
    const line = { route: name, status: res.status, ms: Math.round(performance.now() - started) };
    ctx.log[res.status >= 500 ? 'error' : 'info'](line, 'request completed');
    return res;
  };
}
