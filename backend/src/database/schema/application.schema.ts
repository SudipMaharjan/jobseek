import { pgTable, uuid, varchar } from 'drizzle-orm/pg-core';
import { commonSchema } from './common.schema';
import { job } from './job.schema';
import { user } from './user.schema';
import { relations } from 'drizzle-orm';
import { applicationStatusHistory } from './applicationStatusHistory.schema';

export const application = pgTable('applications', {
  ...commonSchema,
  applicantName: varchar({ length: 256 }).notNull(),
  applicantEmail: varchar({ length: 256 }).notNull(),
  coverLetterUrl: varchar({ length: 256 }),
  resumeUrl: varchar({ length: 256 }).notNull(),
  status: varchar({ length: 50 }).notNull().default('applied'),
  jobId: uuid()
    .notNull()
    .references(() => job.id),
  userId: uuid()
    .notNull()
    .references(() => user.id),
});

export const applicationRelations = relations(application, ({ one, many }) => ({
  job: one(job, {
    fields: [application.jobId],
    references: [job.id],
  }),
  user: one(user, {
    fields: [application.userId],
    references: [user.id],
  }),
  statusHistory: many(applicationStatusHistory),
}));
