import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { conversations } from './conversations';

/**
 * messages — minimal (E0-S3). E2 adds tokens, provider, fallback_used, streaming
 * metadata. `role`/`content` are the minimal turn payload (AC #3); `role` is plain
 * TEXT now (an enum/check can be added later). `client_message_id` supports
 * client-side idempotent retries (Architecture §5.2 / §9.1 "Idempotency").
 */
export const messages = pgTable('messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  conversationId: uuid('conversation_id')
    .notNull()
    .references(() => conversations.id, { onDelete: 'cascade' }),
  role: text('role').notNull(),
  content: text('content').notNull(),
  clientMessageId: uuid('client_message_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
