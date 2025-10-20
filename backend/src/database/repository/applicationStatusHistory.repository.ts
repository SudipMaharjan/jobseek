import type { Database } from '..';
import { applicationStatusHistory } from '../schema/applicationStatusHistory.schema';

export interface CreateStatusHistoryInput {
  applicationId: string;
  status: string;
  note?: string;
}

export class ApplicationStatusHistoryRepository {
  constructor(private readonly database: Database) {}

  async createStatusHistory(data: CreateStatusHistoryInput) {
    const [created] = await this.database
      .insert(applicationStatusHistory)
      .values(data)
      .returning();
    return created;
  }

  async getStatusHistoryByApplicationId(applicationId: string) {
    return this.database.query.applicationStatusHistory.findMany({
      where: (history, { eq }) => eq(history.applicationId, applicationId),
      orderBy: (history, { asc }) => [asc(history.createdAt)],
    });
  }
}
