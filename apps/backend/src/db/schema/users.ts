import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/**
 * users — E1-S3 adds `email` (passwordless OTP identity). E1-S5 adds the basic
 * mother profile: `display_name` (AI address name), `city` (free text, future
 * regional features), `age_group` (analytics segmentation enum). consent lives
 * in its own table (E1-S4). `deleted_at` is the soft-delete marker (GDPR Art. 17
 * grace period). `email` is nullable + unique: created on first verified OTP;
 * case-normalized to lowercase by the auth service.
 */
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').unique(),
  displayName: text('display_name'),
  city: text('city'),
  ageGroup: text('age_group'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});
