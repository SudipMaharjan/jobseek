import { eq, and, ilike } from 'drizzle-orm';
import type { Database } from '..';
import { CreateJobInput, UpdateJobInput } from '@shared/schemas/job/job';
import { job } from '../schema/job.schema';
import { application } from '../schema/application.schema';

export class JobRepository {
  constructor(private readonly database: Database) {}

  async getJobs(
    includeRelations = false,
    filters?: {
      field?: string;
      type?: string;
      location?: string;
    },
  ) {
    const whereConditions = [];

    if (filters?.field) {
      whereConditions.push(eq(job.field, filters.field));
    }

    if (filters?.type) {
      whereConditions.push(eq(job.type, filters.type));
    }

    if (filters?.location) {
      //use ilike for case-insensitive partial matching on location
      whereConditions.push(ilike(job.workLocation, `%${filters.location}%`));
    }

    //combine all conditions with AND
    const whereClause =
      whereConditions.length > 0
        ? whereConditions.length === 1
          ? whereConditions[0]
          : and(...whereConditions)
        : undefined;

    return this.database.query.job.findMany({
      where: whereClause,
      with: includeRelations
        ? {
            applications: true,
          }
        : undefined,
    });
  }

  async getJobById(id: string) {
    return this.database.query.job.findFirst({
      where: (job, { eq }) => eq(job.id, id),
    });
  }

  async getApplicationsForJob(jobId: string) {
    return this.database.query.application.findMany({
      where: (application, { eq }) => eq(application.jobId, jobId),
    });
  }

  async createJob(data: CreateJobInput & { companyId: string }) {
    const [createdJob] = await this.database
      .insert(job)
      .values(data)
      .returning();
    return createdJob;
  }

  async updateJob(id: string, data: UpdateJobInput) {
    const [updatedJob] = await this.database
      .update(job)
      .set(data)
      .where(eq(job.id, id))
      .returning();
    return updatedJob;
  }

  async deleteJob(id: string) {
    //delete all application of this job
    await this.database.delete(application).where(eq(application.jobId, id));

    //delete the job itself
    const [deletedJob] = await this.database
      .delete(job)
      .where(eq(job.id, id))
      .returning();
    return deletedJob;
  }
}
