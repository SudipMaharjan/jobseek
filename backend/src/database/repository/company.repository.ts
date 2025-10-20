import { eq } from 'drizzle-orm';
import type { Database } from '..';
import {
  CompanyRegistrationInput,
  UpdateCompanyInput,
} from '@shared/schemas/company/companyRegistration';
import { company } from '../schema/company.schema';
import { job } from '../schema/job.schema';

export class CompanyRepository {
  constructor(private readonly database: Database) {}

  async getCompany(withRelations = false) {
    return this.database.query.company.findMany({
      with: withRelations
        ? {
            jobs: true,
          }
        : undefined,
    });
  }

  async getCompaniesByOwnerId(ownerId: string, withRelations = false) {
    return this.database.query.company.findMany({
      where: (company, { eq }) => eq(company.ownerId, ownerId),
      with: withRelations
        ? {
            jobs: true,
          }
        : undefined,
    });
  }

  async getCompanyById(id: string) {
    return this.database.query.company.findFirst({
      where: (company, { eq }) => eq(company.id, id),
    });
  }

  async getCompanyByName(companyName: string) {
    return this.database.query.company.findFirst({
      where: (company, { eq }) => eq(company.companyName, companyName),
    });
  }

  async getJobsForCompany(companyId: string) {
    return this.database.query.job.findMany({
      where: (job, { eq }) => eq(job.companyId, companyId),
    });
  }

  async createCompany(data: CompanyRegistrationInput & { ownerId: string }) {
    const [createdCompany] = await this.database
      .insert(company)
      .values(data)
      .returning();
    return createdCompany;
  }

  async updateCompany(id: string, data: UpdateCompanyInput) {
    const [updatedCompany] = await this.database
      .update(company)
      .set(data)
      .where(eq(company.id, id))
      .returning();
    return updatedCompany;
  }

  async verifyCompany(id: string) {
    const [verifiedCompany] = await this.database
      .update(company)
      .set({ isVerified: true })
      .where(eq(company.id, id))
      .returning();
    return verifiedCompany;
  }

  async deleteCompany(id: string) {
    //delete all jobs of this company
    await this.database.delete(job).where(eq(job.companyId, id));

    // Delete the company itself
    const [deletedCompany] = await this.database
      .delete(company)
      .where(eq(company.id, id))
      .returning();
    return deletedCompany;
  }
}
