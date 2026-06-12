import { desc, eq } from 'drizzle-orm';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { requireAuth } from '../auth/middleware';
import { getDb } from '../db/client';
import { legalDocuments, userConsents, userDevices, users } from '../db/schema';
import {
  currentConsentVersion,
  resolveConsentStatus,
  type LegalDocRow,
} from '../users/consentVersion';
import { validateDeviceInput } from '../users/device';
import { validateProfileUpdate } from '../users/profile';

/** Columns the consent-version logic needs from legal_documents. */
const legalCols = {
  version: legalDocuments.version,
  severity: legalDocuments.severity,
  publishedAt: legalDocuments.publishedAt,
  changeSummaryUk: legalDocuments.changeSummaryUk,
};

type Db = ReturnType<typeof getDb>;

/**
 * Fetch only the most-recently-published MAJOR legal doc (0 or 1 rows) — the sole
 * input the consent-version logic needs. Filtering/ordering/limiting in SQL keeps
 * the launch hot path off a full-table scan + JS sort.
 */
async function latestMajorDoc(db: Db): Promise<LegalDocRow[]> {
  return db
    .select(legalCols)
    .from(legalDocuments)
    .where(eq(legalDocuments.severity, 'major'))
    .orderBy(desc(legalDocuments.publishedAt))
    .limit(1);
}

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
 * - POST /me/consent  — records a GDPR consent row (E1-S4 AC #4; E1-S13 re-accept).
 *   Both required consents must be true; marketing is optional. Stores the CURRENT
 *   consent version (from legal_documents) on the row + on users.last_consent_version.
 * - GET  /me/consent-status — current version + whether re-acceptance is needed
 *   (E1-S13 AC #1/#2), driving the version-bump modal.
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
      if (typeof req.body !== 'object' || req.body === null) {
        return reply.status(400).send({
          error: 'Request body must be an object',
          code: 'VALIDATION_ERROR',
          request_id: req.id,
        });
      }
      const body = req.body as ConsentBody;
      const terms = body.consent_terms === true;
      const medical = body.consent_medical_disclaimer === true;

      if (!terms || !medical) {
        return reply.status(400).send({
          error: 'Both required consents must be accepted',
          code: 'VALIDATION_ERROR',
          request_id: req.id,
        });
      }

      const db = getDb();
      const version = currentConsentVersion(await latestMajorDoc(db));
      const now = new Date();
      const userId = req.userId!;

      // Marketing is optional: if the client omits it (e.g. the re-acceptance
      // screen), carry forward the user's prior preference instead of silently
      // revoking it. Only override when the field is explicitly present.
      let marketing: boolean;
      if ('consent_marketing_emails' in body) {
        marketing = body.consent_marketing_emails === true;
      } else {
        const [prev] = await db
          .select({ m: userConsents.consentMarketingEmails })
          .from(userConsents)
          .where(eq(userConsents.userId, userId))
          .orderBy(desc(userConsents.createdAt))
          .limit(1);
        marketing = prev?.m ?? false;
      }

      // Atomic: the audit row + the user's last_consent_version must both land,
      // else a crash between them leaves an infinite re-consent loop.
      await db.transaction(async (tx) => {
        await tx.insert(userConsents).values({
          userId,
          consentTerms: terms,
          consentMedicalDisclaimer: medical,
          consentMarketingEmails: marketing,
          consentVersion: version,
          ip: req.ip,
          userAgent: req.headers['user-agent'] ?? null,
        });
        await tx
          .update(users)
          .set({ lastConsentVersion: version, updatedAt: now })
          .where(eq(users.id, userId));
      });

      return reply.status(201).send({ status: 'recorded', consent_version: version });
    },
  );

  app.get('/me/consent-status', { preHandler: requireAuth }, async (req, reply) => {
    const db = getDb();
    const [user] = await db
      .select({ last: users.lastConsentVersion })
      .from(users)
      .where(eq(users.id, req.userId!));
    if (!user) {
      return reply
        .status(404)
        .send({ error: 'User not found', code: 'NOT_FOUND', request_id: req.id });
    }
    const status = resolveConsentStatus(user.last, await latestMajorDoc(db));
    return reply.status(200).send({
      current_version: status.currentVersion,
      needs_reacceptance: status.needsReacceptance,
      change_summary_uk: status.changeSummaryUk,
      severity: status.severity,
    });
  });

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
      const userId = req.userId!;

      // Atomic: the token row + the notifications_enabled flag must both land,
      // else the token is stored but the flag stays false → push silently dropped.
      await db.transaction(async (tx) => {
        // Upsert by token: a token re-seen after reinstall re-points to this user.
        await tx
          .insert(userDevices)
          .values({
            userId,
            pushToken: result.value.pushToken,
            platform: result.value.platform,
          })
          .onConflictDoUpdate({
            target: userDevices.pushToken,
            set: { userId, platform: result.value.platform, updatedAt: now },
          });
        // Registering a token means the user opted into push.
        await tx
          .update(users)
          .set({ notificationsEnabled: true, updatedAt: now })
          .where(eq(users.id, userId));
      });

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
