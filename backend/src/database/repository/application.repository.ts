import type { Database } from '..';
import { eq, and, ilike, desc, asc } from 'drizzle-orm';
import {
  CreateApplicationInput,
  UpdateApplicationInput,
} from '@shared/schemas/application/application';
import { application } from '../schema/application.schema';
import { job } from '../schema/job.schema';
import { company } from '../schema/company.schema';

export class ApplicationRepository {
  constructor(private readonly database: Database) {}

  async getApplications() {
    return this.database.query.application.findMany({
      with: {
        job: {
          with: {
            company: true,
          },
        },
      },
    });
  }

  async getApplicationById(id: string) {
    return this.database.query.application.findFirst({
      where: (application, { eq }) => eq(application.id, id),
      with: {
        job: {
          with: {
            company: true,
          },
        },
        statusHistory: true,
      },
    });
  }

  async getApplicationsByUserId(userId: string) {
    return this.database.query.application.findMany({
      where: (application, { eq }) => eq(application.userId, userId),
      with: {
        job: {
          with: {
            company: true,
          },
        },
      },
      orderBy: (application, { desc }) => [desc(application.createdAt)],
    });
  }

  async getApplicationsForJob(jobId: string) {
    return this.database.query.application.findMany({
      where: (application, { eq }) => eq(application.jobId, jobId),
      with: {
        job: {
          with: {
            company: true,
          },
        },
      },
    });
  }

  //get all applications for jobs belonging to a company
  async getApplicationsByCompanyId(
    companyId: string,
    filters?: {
      status?: string;
      jobId?: string;
      searchTerm?: string;
      sortBy?: 'createdAt' | 'applicantName' | 'status';
      sortOrder?: 'asc' | 'desc';
    },
  ) {
    const whereConditions = [eq(job.companyId, companyId)];

    if (filters?.status) {
      whereConditions.push(eq(application.status, filters.status));
    }

    if (filters?.jobId) {
      whereConditions.push(eq(application.jobId, filters.jobId));
    }

    if (filters?.searchTerm) {
      //search in applicant name or email
      whereConditions.push(
        ilike(application.applicantName, `%${filters.searchTerm}%`),
      );
    }

    //determine sort order
    const sortOrder = filters?.sortOrder === 'asc' ? asc : desc;
    const sortField = filters?.sortBy || 'createdAt';

    let orderBy;
    switch (sortField) {
      case 'applicantName':
        orderBy = sortOrder(application.applicantName);
        break;
      case 'status':
        orderBy = sortOrder(application.status);
        break;
      default:
        orderBy = sortOrder(application.createdAt);
    }

    return this.database
      .select({
        id: application.id,
        createdAt: application.createdAt,
        updatedAt: application.updatedAt,
        applicantName: application.applicantName,
        applicantEmail: application.applicantEmail,
        coverLetterUrl: application.coverLetterUrl,
        resumeUrl: application.resumeUrl,
        status: application.status,
        jobId: application.jobId,
        userId: application.userId,
        jobTitle: job.title,
        jobType: job.type,
        jobField: job.field,
        companyName: company.companyName,
      })
      .from(application)
      .innerJoin(job, eq(application.jobId, job.id))
      .innerJoin(company, eq(job.companyId, company.id))
      .where(and(...whereConditions))
      .orderBy(orderBy);
  }

  //get applications for a specific job with detailed info
  async getApplicationsForJobDetailed(jobId: string, companyOwnerId: string) {
    return this.database
      .select({
        id: application.id,
        createdAt: application.createdAt,
        updatedAt: application.updatedAt,
        applicantName: application.applicantName,
        applicantEmail: application.applicantEmail,
        coverLetterUrl: application.coverLetterUrl,
        resumeUrl: application.resumeUrl,
        status: application.status,
        jobId: application.jobId,
        userId: application.userId,
        jobTitle: job.title,
        jobDescription: job.description,
        companyName: company.companyName,
        companyId: company.id,
      })
      .from(application)
      .innerJoin(job, eq(application.jobId, job.id))
      .innerJoin(company, eq(job.companyId, company.id))
      .where(
        and(eq(application.jobId, jobId), eq(company.ownerId, companyOwnerId)),
      )
      .orderBy(desc(application.createdAt));
  }

  //update application status for employers
  async updateApplicationStatus(
    applicationId: string,
    status: string,
    companyOwnerId: string,
  ) {
    //verify the application belongs to a job owned by this company owner
    const result = await this.database
      .select({
        applicationId: application.id,
      })
      .from(application)
      .innerJoin(job, eq(application.jobId, job.id))
      .innerJoin(company, eq(job.companyId, company.id))
      .where(
        and(
          eq(application.id, applicationId),
          eq(company.ownerId, companyOwnerId),
        ),
      )
      .limit(1);

    if (result.length === 0) {
      throw new Error('Application not found or access denied');
    }

    const [updatedApplication] = await this.database
      .update(application)
      .set({ status, updatedAt: new Date() })
      .where(eq(application.id, applicationId))
      .returning();

    return updatedApplication;
  }

  //get application statistics for a company
  async getCompanyApplicationStats(companyId: string) {
    return this.database
      .select({
        status: application.status,
        count: application.id,
      })
      .from(application)
      .innerJoin(job, eq(application.jobId, job.id))
      .where(eq(job.companyId, companyId))
      .groupBy(application.status);
  }

  async createApplication(data: CreateApplicationInput) {
    const [createdApplication] = await this.database
      .insert(application)
      //@ts-ignore
      .values(data)
      .returning();
    return createdApplication;
  }

  async updateApplication(applicationId: string, data: UpdateApplicationInput) {
    const [updatedApplication] = await this.database
      .update(application)
      .set(data)
      .where(eq(application.id, applicationId))
      .returning();
    return updatedApplication;
  }

  async deleteApplication(applicationId: string) {
    const [deletedApplication] = await this.database
      .delete(application)
      .where(eq(application.id, applicationId))
      .returning();
    return deletedApplication;
  }
}
