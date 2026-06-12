import { boolean, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from './users';

/**
 * otp_codes — pending one-time codes for passwordless signup/login (E1-S3).
 *
 * The code itself is NEVER stored in plaintext — only a SHA-256 hash
 * (`code_hash`). Keyed by normalized email (not user_id) because the user may
 * not exist yet on first signup. `attempts` backs the 3-strike lockout;
 * `expires_at` enforces the 10-minute validity.
 */
export const otpCodes = pgTable('otp_codes', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull(),
  codeHash: text('code_hash').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  attempts: integer('attempts').notNull().default(0),
  consumedAt: timestamp('consumed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

/**
 * lock_codes — one-time codes for the remote account-lock flow (E1-S11). A mom
 * who lost her phone requests a lock from the web form; this code (emailed,
 * SHA-256 at rest like OTP) confirms the request before all her sessions are
 * revoked. Keyed by normalized email; `attempts` backs a 3-strike lockout.
 */
export const lockCodes = pgTable('lock_codes', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull(),
  codeHash: text('code_hash').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  attempts: integer('attempts').notNull().default(0),
  consumedAt: timestamp('consumed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

/**
 * refresh_tokens — opaque refresh tokens (90-day TTL). Only a SHA-256 hash is
 * stored (`token_hash`); the raw token lives only on the client (secure store).
 * `revoked_at` supports remote logout / device-lock (E1-S11).
 */
export const refreshTokens = pgTable('refresh_tokens', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

/**
 * user_consents — versioned GDPR consent audit trail (E1-S4). One row per
 * acceptance; keeping history (not a single mutable row) lets us prove what was
 * agreed and when, and re-prompt when `consent_version` changes (E1-S13).
 * `ip` / `user_agent` captured for the audit record (architecture §7.4).
 */
export const userConsents = pgTable('user_consents', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  consentTerms: boolean('consent_terms').notNull(),
  consentMedicalDisclaimer: boolean('consent_medical_disclaimer').notNull(),
  consentMarketingEmails: boolean('consent_marketing_emails').notNull().default(false),
  consentVersion: text('consent_version').notNull(),
  ip: text('ip'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
