import { NextResponse } from 'next/server';
import { apiFetch } from '@/lib/api';
import { route } from '@/lib/route';

export const dynamic = 'force-dynamic';

export const GET = route('GET /api/health', async (_req, { correlationId, log }) => {
  const api = await apiFetch('/resources?limit=1', {
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
    correlationId,
  }).then(() => 'up' as const, (err: Error) => {
    log.error({ dependency: 'api', reason: err.message }, 'dependency is down');
    return 'down' as const;
  });

  const healthy = api === 'up';
  return NextResponse.json(
    {
      status: healthy ? 'ok' : 'unavailable',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      dependencies: { api },
    },
    { status: healthy ? 200 : 503, headers: { 'cache-control': 'no-store' } },
  );
});
