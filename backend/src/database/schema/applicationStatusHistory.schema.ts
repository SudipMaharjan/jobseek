import { pgTable, varchar, uuid, text } from 'drizzle-orm/pg-core';
import { commonSchema } from './common.schema';
import { application } from './application.schema';
import { relations } from 'drizzle-orm';

export const applicationStatusHistory = pgTable('application_status_history', {
  ...commonSchema,
  applicationId: uuid()
    .notNull()
    .references(() => application.id),
  status: varchar({ length: 50 }).notNull(),
  note: text(),
});

export const applicationStatusHistoryRelations = relations(
  applicationStatusHistory,
  ({ one }) => ({
    application: one(application, {
      fields: [applicationStatusHistory.applicationId],
      references: [application.id],
    }),
  }),
);
