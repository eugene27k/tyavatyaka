import type { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

/**
 * Stable client error contract: `{ error, code, request_id }`.
 *
 * `code` is a machine-stable string clients can branch on. We derive it from the
 * HTTP status (not the library's raw `error.code`, which varies per plugin) so
 * the contract is predictable: 400→VALIDATION_ERROR/BAD_REQUEST, 401, 403, 404,
 * 429→RATE_LIMITED, 5xx→INTERNAL_SERVER_ERROR.
 */
function codeForStatus(statusCode: number, isValidation: boolean): string {
  if (statusCode >= 500) return 'INTERNAL_SERVER_ERROR';
  switch (statusCode) {
    case 400:
      return isValidation ? 'VALIDATION_ERROR' : 'BAD_REQUEST';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 409:
      return 'CONFLICT';
    case 429:
      return 'RATE_LIMITED';
    default:
      return 'BAD_REQUEST';
  }
}

/**
 * Register the global error handler + a not-found handler, both emitting the
 * uniform `{ error, code, request_id }` shape.
 *
 * - 5xx (and any error with a status < 400, which is a server bug): full detail
 *   logged server-side; client gets a generic message (never leak internals —
 *   architecture §7.1).
 * - 4xx: client gets the (safe) error message + a stable code.
 */
export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((error: FastifyError, req: FastifyRequest, reply: FastifyReply): void => {
    // Treat anything below 400 as a server error: an error carrying a 2xx/3xx
    // status is a bug, not a client-facing error (avoids 304-with-body etc.).
    const rawStatus = error.statusCode ?? 500;
    const statusCode = rawStatus >= 400 ? rawStatus : 500;
    const requestId = req.id;
    const isValidation = Boolean(error.validation);
    const code = codeForStatus(statusCode, isValidation);

    if (statusCode >= 500) {
      req.log.error({ err: error }, 'request failed');
      void reply.status(statusCode).send({
        error: 'Internal Server Error',
        code,
        request_id: requestId,
      });
      return;
    }

    req.log.warn({ err: error }, 'request error');
    void reply.status(statusCode).send({
      error: error.message,
      code,
      request_id: requestId,
    });
  });

  app.setNotFoundHandler((req: FastifyRequest, reply: FastifyReply): void => {
    void reply.status(404).send({
      error: 'Not Found',
      code: 'NOT_FOUND',
      request_id: req.id,
    });
  });
}
