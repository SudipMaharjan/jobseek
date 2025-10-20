import {
  pgTable,
  varchar,
  uuid,
  timestamp,
  boolean,
} from 'drizzle-orm/pg-core';
import { commonSchema } from './common.schema';
import { relations } from 'drizzle-orm';
import { user } from './user.schema';

export const refreshToken = pgTable('refresh_tokens', {
  ...commonSchema,
  token: varchar({ length: 512 }).notNull().unique(),
  expiresAt: timestamp().notNull(),
  revoked: boolean().notNull().default(false),
  userId: uuid()
    .notNull()
    .references(() => user.id),
});

export const refreshTokenRelations = relations(refreshToken, ({ one }) => ({
  user: one(user, {
    fields: [refreshToken.userId],
    references: [user.id],
  }),
}));
