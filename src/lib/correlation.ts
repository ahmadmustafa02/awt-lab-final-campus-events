export const CORRELATION_HEADER = 'x-correlation-id';

// Only accept ids that are safe to write to a log and echo in a header.
const SAFE_ID = /^[\w.-]{1,64}$/;

export function resolveCorrelationId(incoming: string | null): string {
  return incoming && SAFE_ID.test(incoming) ? incoming : crypto.randomUUID();
}
