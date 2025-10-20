import { pgTable, varchar, boolean, uuid, json } from 'drizzle-orm/pg-core';
import { commonSchema } from './common.schema';
import { relations } from 'drizzle-orm';
import { job } from './job.schema';
import { user } from './user.schema';

export const company = pgTable('companies', {
  ...commonSchema,
  companyName: varchar({ length: 100 }).notNull(),
  websiteUrl: varchar({ length: 256 }),
  linkedInUrl: varchar({ length: 256 }),
  contactEmail: varchar({ length: 256 }).notNull(),
  phoneNumber: varchar({ length: 20 }).notNull(),
  description: varchar({ length: 1024 }),
  industry: varchar({ length: 50 }).notNull(),
  companySize: varchar({ length: 50 }),
  location: varchar({ length: 100 }).notNull(),
  logoUrl: varchar({ length: 256 }),
  ownerId: uuid()
    .notNull()
    .references(() => user.id),
  isVerified: boolean(),
});

export const companyRelations = relations(company, ({ many, one }) => ({
  jobs: many(job),
  user: one(user, {
    fields: [company.ownerId],
    references: [user.id],
  }),
}));
