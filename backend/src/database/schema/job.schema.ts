import { pgTable, varchar, uuid } from 'drizzle-orm/pg-core';
import { commonSchema } from './common.schema';
import { relations } from 'drizzle-orm';
import { application } from './application.schema';
import { company } from './company.schema';

export const job = pgTable('jobs', {
  ...commonSchema,
  title: varchar({ length: 256 }).notNull(),
  description: varchar({ length: 1024 }).notNull(),
  workLocation: varchar({ length: 256 }).notNull(),
  type: varchar({ length: 50 }).notNull(),
  salary: varchar({ length: 50 }),
  field: varchar({ length: 50 }).notNull(),
  requirements: varchar({ length: 1024 }),
  responsibilities: varchar({ length: 1024 }),
  companyId: uuid()
    .notNull()
    .references(() => company.id),
});

export const jobRelations = relations(job, ({ many, one }) => ({
  applications: many(application),
  company: one(company, {
    fields: [job.companyId],
    references: [company.id],
  }),
}));
