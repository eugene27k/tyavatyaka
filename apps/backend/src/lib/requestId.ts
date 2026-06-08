import { randomUUID } from 'node:crypto';

import type { FastifyRequest } from 'fastify';

/**
 * Allowed shape for a client-supplied request id: URL-safe, bounded length.
 * Anything outside this is rejected (we generate a fresh UUID instead) — this
 * prevents header-injection (newlines/control chars → ERR_INVALID_CHAR 500 when
 * echoed) and log-amplification (multi-KB ids stamped on every log line).
 */
const REQUEST_ID_PATTERN = /^[A-Za-z0-9._-]{1,128}$/;

/**
 * genReqId for Fastify. Honors a SAFE inbound `x-request-id` (for distributed
 * tracing across the LB/gateway), otherwise generates a UUID. Untrusted/invalid
 * inbound values are discarded — never echoed, never logged verbatim.
 */
export function genReqId(req: FastifyRequest['raw']): string {
  const inbound = req.headers['x-request-id'];
  const value = Array.isArray(inbound) ? inbound[0] : inbound;
  if (typeof value === 'string' && REQUEST_ID_PATTERN.test(value)) {
    return value;
  }
  return randomUUID();
}
