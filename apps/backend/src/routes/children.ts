import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { requireAuth } from '../auth/middleware';
import { getDb } from '../db/client';
import { children } from '../db/schema';
import { ageMonths, isOutOfTargetAge, validateChildInput } from '../users/child';

/**
 * Child-profile routes under /api/v1/children (E1-S6).
 *
 * - POST / — create a child (AC #3). Validates name/DOB/gender/is_first_child,
 *   rejects future or >5y-old DOBs, computes age_months + out_of_target_age, and
 *   returns the saved row. Requires a valid access token (requireAuth).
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
}
