import { Request, Response } from 'express';
import { parseId } from '../utils/id-parser';

import type { ApplicationRepository } from '../database/repository/application.repository';
import type { ApplicationStatusHistoryRepository } from '../database/repository/applicationStatusHistory.repository';
import type { CompanyRepository } from '../database/repository/company.repository';
import {
  createApplicationSchema,
  updateApplicationSchema,
} from '@shared/schemas/application/application';
import { updateApplicationStatusSchema } from '@shared/schemas/application/applicationStatus';
import { validateRequest } from '@shared/schemas/index';

export class ApplicationController {
  constructor(
    private readonly applicationRepository: ApplicationRepository,
    private readonly applicationStatusHistoryRepository: ApplicationStatusHistoryRepository,
    private readonly companyRepository: CompanyRepository,
  ) {}

  async getApplications(req: Request, res: Response): Promise<void> {
    try {
      const applications = await this.applicationRepository.getApplications();
      res.send(applications);
    } catch (error) {
      console.error('Error fetching applications:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async getUserApplications(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ errors: ['User not authenticated'] });
        return;
      }

      const applications =
        await this.applicationRepository.getApplicationsByUserId(userId);

      if (!applications) {
        res.status(404).json({ errors: ['No applications found'] });
        return;
      }

      //transform data to include job and company details
      const enrichedApplications = applications.map((app) => ({
        ...app,
        jobTitle: app.job?.title || 'Unknown Position',
        companyName: app.job?.company?.companyName || 'Unknown Company',
      }));

      res.send(enrichedApplications);
    } catch (error) {
      console.error('Error fetching user applications:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async getCompanyApplications(req: Request, res: Response): Promise<void> {
    try {
      const { companyId } = req.params;
      const validatedCompanyId = parseId(companyId);
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({ errors: ['User not authenticated'] });
        return;
      }

      //verify user owns this company
      const company =
        await this.companyRepository.getCompanyById(validatedCompanyId);
      if (!company || company.ownerId !== userId) {
        res.status(403).json({
          errors: [
            'Access denied. You can only view applications for your own companies.',
          ],
        });
        return;
      }

      //extract filter parameters
      const filters = {
        status: req.query.status ? String(req.query.status) : undefined,
        jobId: req.query.jobId ? String(req.query.jobId) : undefined,
        searchTerm: req.query.searchTerm
          ? String(req.query.searchTerm)
          : undefined,
        sortBy: req.query.sortBy as
          | 'createdAt'
          | 'applicantName'
          | 'status'
          | undefined,
        sortOrder: req.query.sortOrder as 'asc' | 'desc' | undefined,
      };

      const applications =
        await this.applicationRepository.getApplicationsByCompanyId(
          validatedCompanyId,
          filters,
        );

      res.send(applications);
    } catch (error) {
      console.error('Error fetching company applications:', error);
      res
        .status(500)
        .json({ errors: ['Failed to fetch company applications'] });
    }
  }

  //get applications for a specific job for employers
  async getJobApplicationsForEmployer(
    req: Request,
    res: Response,
  ): Promise<void> {
    try {
      const { jobId } = req.params;
      const validatedJobId = parseId(jobId);
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({ errors: ['User not authenticated'] });
        return;
      }

      const applications =
        await this.applicationRepository.getApplicationsForJobDetailed(
          validatedJobId,
          userId,
        );

      res.send(applications);
    } catch (error) {
      console.error('Error fetching job applications:', error);
      res.status(500).json({ errors: ['Failed to fetch job applications'] });
    }
  }

  //update application status by employers
  async updateApplicationStatus(req: Request, res: Response): Promise<void> {
    try {
      const { applicationId } = req.params;
      const validatedApplicationId = parseId(applicationId);
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({ errors: ['User not authenticated'] });
        return;
      }

      const result = validateRequest(updateApplicationStatusSchema, req.body);
      if (!result.success) {
        res.status(400).json({ errors: [result.error] });
        return;
      }

      //get current application to check status change
      const currentApplication =
        await this.applicationRepository.getApplicationById(
          validatedApplicationId,
        );
      if (!currentApplication) {
        res.status(404).json({ errors: ['Application not found'] });
        return;
      }

      //update application status
      const updatedApplication =
        await this.applicationRepository.updateApplicationStatus(
          validatedApplicationId,
          result.data.status,
          userId,
        );

      //create status history entry
      await this.applicationStatusHistoryRepository.createStatusHistory({
        applicationId: validatedApplicationId,
        status: result.data.status,
        note:
          result.data.note ||
          `Status changed from ${currentApplication.status} to ${result.data.status}`,
      });

      res.send({
        ...updatedApplication,
        message: 'Application status updated successfully',
      });
    } catch (error) {
      console.error('Error updating application status:', error);
      if (
        error instanceof Error &&
        error.message === 'Application not found or access denied'
      ) {
        res
          .status(403)
          .json({ errors: ['Access denied or application not found'] });
      } else {
        res
          .status(500)
          .json({ errors: ['Failed to update application status'] });
      }
    }
  }

  //get application statistics for a company
  async getCompanyApplicationStats(req: Request, res: Response): Promise<void> {
    try {
      const { companyId } = req.params;
      const validatedCompanyId = parseId(companyId);
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({ errors: ['User not authenticated'] });
        return;
      }

      //verify taht the user owns this company
      const company =
        await this.companyRepository.getCompanyById(validatedCompanyId);
      if (!company || company.ownerId !== userId) {
        res.status(403).json({
          errors: [
            'Access denied. You can only view statistics for your own companies.',
          ],
        });
        return;
      }

      const stats =
        await this.applicationRepository.getCompanyApplicationStats(
          validatedCompanyId,
        );

      const formattedStats = {
        total: stats.reduce((sum, stat) => sum + Number(stat.count), 0),
        byStatus: stats.reduce(
          (acc, stat) => {
            acc[stat.status] = Number(stat.count);
            return acc;
          },
          {} as Record<string, number>,
        ),
      };

      res.send(formattedStats);
    } catch (error) {
      console.error('Error fetching company application stats:', error);
      res
        .status(500)
        .json({ errors: ['Failed to fetch application statistics'] });
    }
  }

  async getApplicationWithHistory(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      const validatedId = parseId(id);

      const application =
        await this.applicationRepository.getApplicationById(validatedId);
      if (!application) {
        res.status(404).json({ errors: ['Application not found'] });
        return;
      }

      //ensure user can only access their own applications
      if (application.userId !== userId) {
        res.status(403).json({ errors: ['Access denied'] });
        return;
      }

      //get real status history
      const statusHistory =
        await this.applicationStatusHistoryRepository.getStatusHistoryByApplicationId(
          validatedId,
        );

      const enrichedApplication = {
        ...application,
        jobTitle: application.job?.title || 'Unknown Position',
        companyName: application.job?.company?.companyName || 'Unknown Company',
        statusHistory: statusHistory.map((history) => ({
          status: history.status,
          date: history.createdAt!.toISOString(),
          note: history.note,
        })),
      };

      res.send(enrichedApplication);
    } catch (error) {
      console.error('Error fetching application details:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async getApplicationById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = parseId(id);
      const application =
        await this.applicationRepository.getApplicationById(validatedId);
      if (!application) {
        res.status(404).send({ errors: 'Application not found' });
        return;
      }
      res.send(application);
    } catch (error) {
      console.error('Error fetching application by ID:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async createApplication(req: Request, res: Response): Promise<void> {
    try {
      const result = validateRequest(createApplicationSchema, req.body);
      if (!result.success) {
        console.error('Validation error:', result.error);
        res.status(400).json({ errors: result.error });
        return;
      }

      const applicationData = {
        ...result.data,
        userId: req.user?.id,
      };
      const createdApplication =
        await this.applicationRepository.createApplication(applicationData);

      //create initial status history entry
      await this.applicationStatusHistoryRepository.createStatusHistory({
        applicationId: createdApplication.id,
        status: 'applied',
        note: 'Application submitted successfully',
      });

      res.status(201).send(createdApplication);
    } catch (error) {
      console.error('Error creating application:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async updateApplication(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = parseId(id);

      const existingApplication =
        await this.applicationRepository.getApplicationById(validatedId);
      if (!existingApplication) {
        res.status(404).send({ errors: 'Application not found' });
        return;
      }

      const result = validateRequest(updateApplicationSchema, req.body);
      if (!result.success) {
        console.error('Validation error:', result.error);
        res.status(400).json({ errors: result.error });
        return;
      }

      const updatedApplication =
        await this.applicationRepository.updateApplication(
          validatedId,
          result.data,
        );

      //if status changed, create history entry
      if (
        result.data.status &&
        result.data.status !== existingApplication.status
      ) {
        await this.applicationStatusHistoryRepository.createStatusHistory({
          applicationId: validatedId,
          status: result.data.status,
          note: `Status changed from ${existingApplication.status} to ${result.data.status}`,
        });
      }

      res.send(updatedApplication);
    } catch (error) {
      console.error('Error updating application:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async deleteApplication(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      const validatedId = parseId(id);

      const existingApplication =
        await this.applicationRepository.getApplicationById(validatedId);
      if (!existingApplication) {
        res.status(404).send({ errors: 'Application not found' });
        return;
      }

      //ensure user can only delete their own applications
      if (existingApplication.userId !== userId) {
        res
          .status(403)
          .json({ errors: ['You can only withdraw your own applications'] });
        return;
      }

      //only allow withdrawal if status is 'applied'
      if (existingApplication.status !== 'applied') {
        res.status(400).json({
          errors: ['Can only withdraw applications with "applied" status'],
        });
        return;
      }

      await this.applicationRepository.deleteApplication(validatedId);
      res.status(204).send({});
    } catch (error) {
      console.error('Error deleting application:', error);
      res.status(500).json({ errors: [error] });
    }
  }
}
