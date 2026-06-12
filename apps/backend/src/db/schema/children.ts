import { boolean, date, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from './users';

/**
 * children — E1-S6 adds the core child profile. `date_of_birth` is a calendar
 * DATE (no time/zone — a birthday is a day, not an instant); `age_months` is NOT
 * stored, it's computed on read. `gender` is a text enum ('girl' | 'boy' |
 * 'unspecified'). `out_of_target_age` records that the user proceeded past the
 * 4–28-month support window (AC #2). `initial_concerns` is a set of standardized
 * enum tags (E1-S7); `temperament_tags` is the NYLS-derived quiz result (E1-S9 /
 * E9). Many children per user is supported by schema (one active profile in MVP UI).
 */
export const children = pgTable('children', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  dateOfBirth: date('date_of_birth', { mode: 'string' }).notNull(),
  gender: text('gender').notNull(),
  isFirstChild: boolean('is_first_child').notNull(),
  outOfTargetAge: boolean('out_of_target_age').notNull().default(false),
  initialConcerns: text('initial_concerns').array(),
  temperamentTags: text('temperament_tags').array(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});
