import { drizzle } from 'drizzle-orm/node-postgres';
import { databaseSchema } from './schema';
import { ENV } from '../config/env.config';

export const db = drizzle({
  connection: ENV.DATABASE_URL,
  schema: databaseSchema,
  casing: 'snake_case',
});

export type Database = typeof db;
