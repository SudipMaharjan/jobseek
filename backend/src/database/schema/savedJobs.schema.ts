import { pgTable, uuid } from 'drizzle-orm/pg-core';
import { commonSchema } from './common.schema';
import { relations } from 'drizzle-orm';
import { user } from './user.schema';
import { job } from './job.schema';

export const savedJob = pgTable('savedJobs', {
  ...commonSchema,
  userId: uuid()
    .notNull()
    .references(() => user.id),
  jobId: uuid()
    .notNull()
    .references(() => job.id),
});

export const savedJobRelations = relations(savedJob, ({ one }) => ({
  job: one(job, {
    fields: [savedJob.jobId],
    references: [job.id],
  }),
  user: one(user, {
    fields: [savedJob.userId],
    references: [user.id],
  }),
}));
