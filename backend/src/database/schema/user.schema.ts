import { pgTable, varchar } from "drizzle-orm/pg-core";
import { commonSchema } from "./common.schema";
import {application} from "./application.schema";
import { company } from "./company.schema";
import { relations } from "drizzle-orm";

export const user = pgTable('users',{
    ...commonSchema,
    name: varchar({ length: 256 }).notNull(),
    email: varchar({ length: 256 }).notNull(),
    password: varchar({ length: 256 }).notNull(),
    role: varchar({ length: 50 }).notNull(),
})

export const userRelations = relations(user, ({ many }) => ({
  applications: many(application),  //apply for jobs as applicant(user)
  companies: many(company)          //register company as employer(user)
}));