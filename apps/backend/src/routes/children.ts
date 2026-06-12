import { and, eq } from 'drizzle-orm';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { requireAuth } from '../auth/middleware';
import { getDb } from '../db/client';
import { children } from '../db/schema';
import { ageMonths, isOutOfTargetAge, validateChildInput } from '../users/child';
import { validateConcerns } from '../users/concerns';

/**
 * Child-profile routes under /api/v1/children (E1-S6, E1-S7).
 *
 * - POST /      — create a child (E1-S6 AC #3). Validates name/DOB/gender/
 *   is_first_child, rejects future or >5y-old DOBs, computes age_months +
 *   out_of_target_age, returns the saved row.
 * - PATCH /:id  — set initial_concerns (E1-S7 AC #5). Validates 1–9 unique enum
 *   tags; ownership-scoped (id AND user_id) so a user can only edit their own
 *   child → 404 otherwise.
 *
 * All routes require a valid access token (requireAuth → req.userId).
 */
export async function childrenRoutes(app: FastifyInstance): Promise<void> {
  app.post('/', { preHandler: requireAuth }, async (req: FastifyRequest, reply: FastifyReply) => {
    const now = new Date();
    const result = validateChildInput(req.body, now);
    if (!result.ok) {
      return reply.status(400).send({
        error: result.error,
        code: result.code,
        request_id: req.id,
      });
    }

    const months = ageMonths(result.value.dateOfBirth, now);
    const outOfTarget = isOutOfTargetAge(months);

    const db = getDb();
    const [row] = await db
      .insert(children)
      .values({
        userId: req.userId!,
        name: result.value.name,
        dateOfBirth: result.value.dateOfBirth,
        gender: result.value.gender,
        isFirstChild: result.value.isFirstChild,
        outOfTargetAge: outOfTarget,
      })
      .returning({
        id: children.id,
        name: children.name,
        dateOfBirth: children.dateOfBirth,
        gender: children.gender,
        isFirstChild: children.isFirstChild,
        outOfTargetAge: children.outOfTargetAge,
      });

    return reply.status(201).send({
      id: row!.id,
      name: row!.name,
      date_of_birth: row!.dateOfBirth,
      gender: row!.gender,
      is_first_child: row!.isFirstChild,
      age_months: months,
      out_of_target_age: row!.outOfTargetAge,
    });
  });

  app.patch<{ Params: { id: string } }>(
    '/:id',
    { preHandler: requireAuth },
    async (req, reply: FastifyReply) => {
      const result = validateConcerns(req.body);
      if (!result.ok) {
        return reply.status(400).send({
          error: result.error,
          code: result.code,
          request_id: req.id,
        });
      }

      const db = getDb();
      const [row] = await db
        .update(children)
        .set({ initialConcerns: result.value, updatedAt: new Date() })
        // Ownership-scoped: a user can only touch their own child.
        .where(and(eq(children.id, req.params.id), eq(children.userId, req.userId!)))
        .returning({ id: children.id, initialConcerns: children.initialConcerns });

      if (!row) {
        return reply.status(404).send({
          error: 'Child not found',
          code: 'NOT_FOUND',
          request_id: req.id,
        });
      }

      return reply.status(200).send({ id: row.id, initial_concerns: row.initialConcerns });
    },
  );
}
