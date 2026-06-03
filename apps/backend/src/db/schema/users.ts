import { pgTable, timestamp, uuid } from 'drizzle-orm/pg-core';

/**
 * users — minimal, forward-compatible (E0-S3). Later stories add columns:
 * email + OTP auth (E1-S3), display_name/city/age_group (E1-S5), consent (E1-S4).
 * `deleted_at` is the soft-delete marker (GDPR Art. 17 grace period).
 */
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});
