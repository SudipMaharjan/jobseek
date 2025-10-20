import { eq, and, ilike } from 'drizzle-orm';
import type { Database } from '..';
import { savedJob } from '../schema/savedJobs.schema';

export class SavedJobRepository {
  constructor(private readonly database: Database) {}

  async getSavedJobs(userId: string) {
    const savedJobs = await this.database.query.savedJob.findMany({
      where: eq(savedJob.userId, userId),
      with: {
        job: true,
      },
    });
    return savedJobs;
  }

  async saveJob(data: { userId: string; jobId: string }) {
    const [createdJob] = await this.database
      .insert(savedJob)
      .values({
        userId: data.userId,
        jobId: data.jobId,
      })
      .onConflictDoNothing()
      .returning();

    return createdJob;
  }

  async unsaveJob(id: string) {
    const [unsavedJob] = await this.database
      .delete(savedJob)
      .where(eq(savedJob.jobId, id))
      .returning();
    return unsavedJob;
  }
}
