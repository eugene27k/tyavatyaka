import { sql } from 'drizzle-orm';
import { check, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/**
 * legal_documents — versioned Terms / Privacy docs (E1-S13, closes C12). The
 * landing site renders the bodies; the app only needs the version + change
 * summary to drive re-acceptance. `severity` distinguishes a `major` bump
 * (requires re-acceptance) from a `minor` one (typo/formatting — no re-prompt,
 * AC #7). `body_en` / `change_summary_en` are nullable (UA-only MVP, EN is E10).
 *
 * DB CHECK constraints pin `doc_type` and `severity` to their enums: the consent
 * gate compares `severity === 'major'` exactly, so a stray 'Major'/typo would
 * silently disable re-acceptance for a real legal change. The constraint makes
 * that a write-time error instead of a silent compliance gap.
 */
export const legalDocuments = pgTable(
  'legal_documents',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    docType: text('doc_type').notNull(), // 'terms' | 'privacy'
    version: text('version').notNull(), // semver
    bodyUk: text('body_uk'),
    bodyEn: text('body_en'),
    changeSummaryUk: text('change_summary_uk'),
    changeSummaryEn: text('change_summary_en'),
    severity: text('severity').notNull(), // 'minor' | 'major'
    publishedAt: timestamp('published_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    check('legal_documents_doc_type_check', sql`${table.docType} in ('terms', 'privacy')`),
    check('legal_documents_severity_check', sql`${table.severity} in ('minor', 'major')`),
  ],
);
