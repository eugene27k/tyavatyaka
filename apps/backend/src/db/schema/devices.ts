import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from './users';

/**
 * user_devices — push tokens for FCM/APNs (E1-S8). One row per device token;
 * `push_token` is unique so a token re-seen after reinstall upserts (refreshes
 * the owner + timestamp) rather than duplicating. `platform` is 'ios' | 'android'.
 * Presence of a row + `users.notifications_enabled` gates daily check-in push (E5).
 */
export const userDevices = pgTable('user_devices', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  pushToken: text('push_token').notNull().unique(),
  platform: text('platform').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
