import { NextResponse } from 'next/server';
import { apiFetch } from '@/lib/api';
import { route } from '@/lib/route';
import type { CampusEvent, Page } from '@/lib/types';

/** Options for the reservation form. */
export const GET = route('GET /api/resources', async (_req, { correlationId }) =>
  NextResponse.json(await apiFetch<Page<CampusEvent>>('/resources?limit=50', { cache: 'no-store', correlationId })));
