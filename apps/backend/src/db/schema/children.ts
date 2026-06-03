import { pgTable, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from './users';

/**
 * children — minimal (E0-S3). E1-S6 adds name, date_of_birth, gender,
 * is_first_child, temperament_tags, initial_concerns.
 */
export const children = pgTable('children', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});
