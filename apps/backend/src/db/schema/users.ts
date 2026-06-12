import { boolean, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/**
 * users — E1-S3 adds `email` (passwordless OTP identity). E1-S5 adds the basic
 * mother profile: `display_name` (AI address name), `city` (free text, future
 * regional features), `age_group` (analytics segmentation enum). `notifications_
 * enabled` (E1-S8) gates daily check-in push (E5). `tokens_valid_after` (E1-S11)
 * invalidates every access token issued before it — the remote account-lock kill
 * switch for stateless JWTs. consent lives in its own table (E1-S4); device push
 * tokens in `user_devices` (E1-S8). `deleted_at` is the soft-delete marker (GDPR
 * Art. 17 grace period). `email` is nullable + unique: created on first verified
 * OTP; case-normalized to lowercase by the auth service.
 */
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').unique(),
  displayName: text('display_name'),
  city: text('city'),
  ageGroup: text('age_group'),
  notificationsEnabled: boolean('notifications_enabled').notNull().default(false),
  lastConsentVersion: text('last_consent_version'),
  tokensValidAfter: timestamp('tokens_valid_after', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});
