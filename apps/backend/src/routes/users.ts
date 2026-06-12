import { eq } from 'drizzle-orm';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { requireAuth } from '../auth/middleware';
import { CONSENT_VERSION } from '../config/constants';
import { getDb } from '../db/client';
import { userConsents, userDevices, users } from '../db/schema';
import { validateDeviceInput } from '../users/device';
import { validateProfileUpdate } from '../users/profile';

interface ConsentBody {
  consent_terms?: unknown;
  consent_medical_disclaimer?: unknown;
  consent_marketing_emails?: unknown;
}

/**
 * Authenticated user routes under /api/v1/users (E1-S4, E1-S5, E1-S8).
 *
 * - PATCH /me         — partial mother-profile update (E1-S5 AC #3):
 *   display_name / city / age_group. Validated by `validateProfileUpdate`.
 * - POST /me/consent  — records a GDPR consent row (E1-S4 AC #4). Both required
 *   consents must be true; marketing is optional. Stored as a versioned audit
 *   row (history kept) with IP + user-agent.
 * - POST /me/devices  — registers a push token (E1-S8 AC #3); upserts by token
 *   (reinstall-safe) and flips notifications_enabled on.
 * - POST /me/delete   — hard-deletes the account (E1-S4 AC #5 "Не погоджуюсь").
 *   FKs cascade (refresh_tokens, consents, devices, children, …).
 *
 * All routes require a valid access token (requireAuth → req.userId).
 */
export async function userRoutes(app: FastifyInstance): Promise<void> {
  app.patch(
    '/me',
    { preHandler: requireAuth },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const result = validateProfileUpdate(req.body);
      if (!result.ok) {
        return reply.status(400).send({
          error: result.error,
          code: 'VALIDATION_ERROR',
          request_id: req.id,
        });
      }

      const db = getDb();
      const [row] = await db
        .update(users)
        .set({ ...result.value, updatedAt: new Date() })
        .where(eq(users.id, req.userId!))
        .returning({
          id: users.id,
          displayName: users.displayName,
          city: users.city,
          ageGroup: users.ageGroup,
        });

      if (!row) {
        return reply.status(404).send({
          error: 'User not found',
          code: 'NOT_FOUND',
          request_id: req.id,
        });
      }

      return reply.status(200).send({
        id: row.id,
        display_name: row.displayName,
        city: row.city,
        age_group: row.ageGroup,
      });
    },
  );

  app.post(
    '/me/consent',
    { preHandler: requireAuth },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const body = req.body as ConsentBody;
      const terms = body.consent_terms === true;
      const medical = body.consent_medical_disclaimer === true;
      const marketing = body.consent_marketing_emails === true;

      if (!terms || !medical) {
        return reply.status(400).send({
          error: 'Both required consents must be accepted',
          code: 'VALIDATION_ERROR',
          request_id: req.id,
        });
      }

      const db = getDb();
      await db.insert(userConsents).values({
        userId: req.userId!,
        consentTerms: terms,
        consentMedicalDisclaimer: medical,
        consentMarketingEmails: marketing,
        consentVersion: CONSENT_VERSION,
        ip: req.ip,
        userAgent: req.headers['user-agent'] ?? null,
      });

      return reply.status(201).send({ status: 'recorded', consent_version: CONSENT_VERSION });
    },
  );

  app.post(
    '/me/devices',
    { preHandler: requireAuth },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const result = validateDeviceInput(req.body);
      if (!result.ok) {
        return reply.status(400).send({
          error: result.error,
          code: result.code,
          request_id: req.id,
        });
      }

      const db = getDb();
      const now = new Date();
      // Upsert by token: a token re-seen after reinstall re-points to this user.
      await db
        .insert(userDevices)
        .values({
          userId: req.userId!,
          pushToken: result.value.pushToken,
          platform: result.value.platform,
        })
        .onConflictDoUpdate({
          target: userDevices.pushToken,
          set: { userId: req.userId!, platform: result.value.platform, updatedAt: now },
        });

      // Registering a token means the user opted into push.
      await db
        .update(users)
        .set({ notificationsEnabled: true, updatedAt: now })
        .where(eq(users.id, req.userId!));

      return reply.status(201).send({ status: 'registered', notifications_enabled: true });
    },
  );

  app.post(
    '/me/delete',
    { preHandler: requireAuth },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const db = getDb();
      await db.delete(users).where(eq(users.id, req.userId!));
      return reply.status(200).send({ status: 'deleted' });
    },
  );
}
