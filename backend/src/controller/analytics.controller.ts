import { Request, Response } from 'express';
import { parseId } from '../utils/id-parser';
import type { JobRepository } from '../database/repository/job.repository';
import type { ApplicationRepository } from '../database/repository/application.repository';
import type { CompanyRepository } from '../database/repository/company.repository';

export class AnalyticsController {
  constructor(
    private readonly jobRepository: JobRepository,
    private readonly applicationRepository: ApplicationRepository,
    private readonly companyRepository: CompanyRepository,
  ) {}

  async getJobAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = parseId(id);

      const job = await this.jobRepository.getJobById(validatedId);
      if (!job) {
        res.status(404).json({ errors: ['Job not found'] });
        return;
      }

      const company = await this.companyRepository.getCompanyById(
        job.companyId,
      );
      if (!company || company.ownerId !== req.user?.id) {
        res.status(403).json({
          errors: [
            'Access denied. You can only view analytics for your own jobs.',
          ],
        });
        return;
      }

      const applications =
        await this.applicationRepository.getApplicationsForJob(validatedId);

      //calculate analytics (mock data for now)
      const totalApplications = applications.length;
      const applicationsByStatus = applications.reduce(
        (acc, app) => {
          acc[app.status] = (acc[app.status] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      );

      //get recent 10 applications
      const recentApplications = applications
        .sort(
          (a, b) =>
            new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime(),
        )
        .slice(0, 10)
        .map((app) => ({
          id: app.id,
          applicantName: app.applicantName,
          applicantEmail: app.applicantEmail,
          status: app.status,
          createdAt: app.createdAt!.toISOString(),
        }));

      //this is just made up data for now, maybe later we can track it
      const analytics = {
        jobId: job.id,
        title: job.title,
        companyName: company.companyName,
        postedDate: job.createdAt!.toISOString(),
        totalApplications,
        applicationsByStatus,
        recentApplications,
        views: Math.floor(Math.random() * 1000) + 100,
        clickThroughRate: Math.floor(Math.random() * 20) + 5,
      };

      res.json(analytics);
    } catch (error) {
      console.error('Error fetching job analytics:', error);
      res.status(500).json({ errors: ['Failed to fetch job analytics'] });
    }
  }
}
