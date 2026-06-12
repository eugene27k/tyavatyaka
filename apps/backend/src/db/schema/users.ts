import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/**
 * users — E1-S3 adds `email` (passwordless OTP identity). Later stories add
 * display_name/city/age_group (E1-S5), consent (E1-S4). `deleted_at` is the
 * soft-delete marker (GDPR Art. 17 grace period). `email` is nullable + unique:
 * created on first verified OTP; case-normalized to lowercase by the auth service.
 */
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});
