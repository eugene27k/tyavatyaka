import { ageMonths } from '@tyavatyaka/shared';
import { and, desc, eq, gt, sql } from 'drizzle-orm';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { AiUnavailableError, getAiProvider, type AiContext, type ChatTurn } from '../ai';
import { validateMessageInput } from '../ai/message';
import { requireAuth } from '../auth/middleware';
import { loadEnv } from '../config/env';
import { getDb } from '../db/client';
import { children, conversations, messages } from '../db/schema';

/**
 * Free-tier daily message cap (E2 scaffold for the AI-cost guardrail, DEC-PRD-021).
 * Bounds LLM spend until E8 wires real per-tier limits (free vs 250/week paid).
 * Generous enough not to block a demo; the mechanism is what matters.
 */
const FREE_TIER_DAILY_LIMIT = 50;

interface MsgRow {
  id: string;
  role: string;
  content: string;
  createdAt: Date;
}

function serialize(m: MsgRow): Record<string, unknown> {
  return { id: m.id, role: m.role, content: m.content, created_at: m.createdAt };
}

/**
 * Conversation routes under /api/v1/conversations (E2-S3).
 *
 * - POST /messages — append a user turn + return the AI turn. Validates content,
 *   is idempotent on client_message_id, ownership-scoped on conversation_id,
 *   enforces the free-tier daily cap, and personalizes via the active child.
 *   The reply comes from the pluggable AI provider (mock until LLM keys, E2-S6/S7).
 */
export async function conversationRoutes(app: FastifyInstance): Promise<void> {
  const provider = getAiProvider(loadEnv());

  app.post(
    '/messages',
    { preHandler: requireAuth },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const result = validateMessageInput(req.body);
      if (!result.ok) {
        return reply
          .status(400)
          .send({ error: result.error, code: result.code, request_id: req.id });
      }
      const { content, conversationId, clientMessageId } = result.value;
      const db = getDb();
      const userId = req.userId!;

      // Idempotent retry: this client_message_id was already processed → return the
      // reply that actually followed THIS user turn (not the latest in the convo —
      // another message may have completed in between), don't create a duplicate.
      const [dupe] = await db
        .select({ conversationId: messages.conversationId, createdAt: messages.createdAt })
        .from(messages)
        .where(eq(messages.clientMessageId, clientMessageId))
        .limit(1);
      if (dupe) {
        const [owned] = await db
          .select({ id: conversations.id })
          .from(conversations)
          .where(and(eq(conversations.id, dupe.conversationId), eq(conversations.userId, userId)))
          .limit(1);
        if (!owned) {
          return reply
            .status(404)
            .send({ error: 'Conversation not found', code: 'NOT_FOUND', request_id: req.id });
        }
        const [ai] = await db
          .select()
          .from(messages)
          .where(
            and(
              eq(messages.conversationId, dupe.conversationId),
              eq(messages.role, 'assistant'),
              gt(messages.createdAt, dupe.createdAt),
            ),
          )
          .orderBy(messages.createdAt)
          .limit(1);
        return reply.status(200).send({
          conversation_id: dupe.conversationId,
          ai_message: ai ? serialize(ai) : null,
          idempotent: true,
        });
      }

      // Free-tier daily cap (cost guardrail).
      const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const [usage] = await db
        .select({ cnt: sql<number>`count(*)::int` })
        .from(messages)
        .innerJoin(conversations, eq(messages.conversationId, conversations.id))
        .where(
          and(
            eq(conversations.userId, userId),
            eq(messages.role, 'user'),
            gt(messages.createdAt, cutoff),
          ),
        );
      if (Number(usage?.cnt ?? 0) >= FREE_TIER_DAILY_LIMIT) {
        return reply.status(429).send({
          error: 'Daily message limit reached',
          code: 'LIMIT_REACHED',
          request_id: req.id,
        });
      }

      // Resolve (or create) the conversation, ownership-scoped.
      let convId: string;
      if (conversationId === 'new') {
        const [created] = await db.insert(conversations).values({ userId }).returning({
          id: conversations.id,
        });
        convId = created!.id;
      } else {
        const [owned] = await db
          .select({ id: conversations.id })
          .from(conversations)
          .where(and(eq(conversations.id, conversationId), eq(conversations.userId, userId)))
          .limit(1);
        if (!owned) {
          return reply
            .status(404)
            .send({ error: 'Conversation not found', code: 'NOT_FOUND', request_id: req.id });
        }
        convId = owned.id;
      }

      // Personalization context from the active child profile.
      const [child] = await db
        .select({
          name: children.name,
          dob: children.dateOfBirth,
          concerns: children.initialConcerns,
          temperament: children.temperamentTags,
        })
        .from(children)
        .where(eq(children.userId, userId))
        .orderBy(desc(children.createdAt))
        .limit(1);
      const ctx: AiContext = {};
      if (child) {
        ctx.childName = child.name;
        ctx.ageMonths = ageMonths(child.dob, new Date());
        if (child.concerns?.length) ctx.concerns = child.concerns;
        if (child.temperament?.length) ctx.temperamentTags = child.temperament;
      }

      // Build history (prior turns + this one) for the provider.
      const prior = await db
        .select({ role: messages.role, content: messages.content })
        .from(messages)
        .where(eq(messages.conversationId, convId))
        .orderBy(messages.createdAt);
      const history: ChatTurn[] = prior.map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      }));
      history.push({ role: 'user', content });

      // Generate the reply BEFORE persisting anything, so a provider failure
      // leaves no orphaned user turn — the client can simply retry (E2-S3 AC #7).
      let replyText: string;
      try {
        replyText = await provider.generateReply(history, ctx);
      } catch (err) {
        if (err instanceof AiUnavailableError) {
          return reply.status(503).send({
            error: 'Тяватяка зараз перевантажена, спробуй за хвилину',
            code: 'AI_UNAVAILABLE',
            request_id: req.id,
          });
        }
        throw err;
      }

      // Persist the user turn + the AI turn.
      const [userMsg] = await db
        .insert(messages)
        .values({ conversationId: convId, role: 'user', content, clientMessageId })
        .returning();
      const [aiMsg] = await db
        .insert(messages)
        .values({ conversationId: convId, role: 'assistant', content: replyText })
        .returning();

      return reply.status(201).send({
        conversation_id: convId,
        user_message: serialize(userMsg!),
        ai_message: serialize(aiMsg!),
      });
    },
  );
}
