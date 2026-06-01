import type { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

/**
 * Global error handler producing a stable client contract:
 *   { error: string, code: string, request_id: string }
 *
 * - 5xx: full detail logged server-side; client gets a generic message + code
 *   (never leak stack traces or internal messages — architecture §7.1).
 * - 4xx: client gets the error message + a stable code for programmatic handling.
 */
export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler(
    (error: FastifyError, req: FastifyRequest, reply: FastifyReply): void => {
      const statusCode = error.statusCode ?? 500;
      const requestId = req.id;

      if (statusCode >= 500) {
        req.log.error({ err: error }, 'request failed');
        void reply.status(statusCode).send({
          error: 'Internal Server Error',
          code: 'INTERNAL_ERROR',
          request_id: requestId,
        });
        return;
      }

      req.log.warn({ err: error }, 'request error');
      void reply.status(statusCode).send({
        error: error.message,
        code: error.code ?? 'BAD_REQUEST',
        request_id: requestId,
      });
    },
  );
}
