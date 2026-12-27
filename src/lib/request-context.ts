import { headers } from 'next/headers';
import { CORRELATION_HEADER, resolveCorrelationId } from './correlation';
import { logger } from './logger';

/** The correlation id set by the middleware, and a logger that adds it to every line. */
export async function getRequestContext() {
  const correlationId = resolveCorrelationId((await headers()).get(CORRELATION_HEADER));
  return { correlationId, log: logger.child({ correlationId }) };
}
