import { Request, Response } from 'express';
import { parseId } from '../utils/id-parser';
import { z } from 'zod';
import { JobRepository } from '../database/repository/job.repository';
import { CompanyRepository } from '../database/repository/company.repository';
import { createJobSchema, updateJobSchema } from '@shared/schemas/job/job';
import { validateRequest } from '@shared/schemas/index';

export class JobController {
  constructor(
    private readonly jobRepository: JobRepository,
    private readonly companyRepository: CompanyRepository,
  ) {}

  async getJobs(req: Request, res: Response): Promise<void> {
    try {
      const withRelations = z
        .boolean()
        .default(false)
        .parse(
          req.query.withRelations === 'true' ||
            req.query.withRelations === undefined,
        );

      //extract and validate filter parameters
      const filters = {
        field: req.query.field ? String(req.query.field) : undefined,
        type: req.query.type ? String(req.query.type) : undefined,
        location: req.query.location ? String(req.query.location) : undefined,
      };

      const jobs = await this.jobRepository.getJobs(withRelations, filters);
      res.send(jobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async getJobById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = parseId(id);
      const job = await this.jobRepository.getJobById(validatedId);
      if (!job) {
        res.status(404).json({ errors: ['Job not found'] });
        return;
      }
      res.send(job);
    } catch (error) {
      console.error('Error fetching job by ID:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async getApplicationsForJob(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = parseId(id);
      const applications =
        await this.jobRepository.getApplicationsForJob(validatedId);
      if (!applications) {
        res
          .status(404)
          .json({ errors: ['Application for this job not found'] });
        return;
      }
      res.send(applications);
    } catch (error) {
      console.error('Error fetching applications for job:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async createJob(req: Request, res: Response): Promise<void> {
    try {
      const result = validateRequest(createJobSchema, req.body);
      if (!result.success) {
        console.error('Validation error:', result.error);
        res.status(400).json({ errors: result.error });
        return;
      }

      const companyName = result.data.companyName;
      const existingCompany =
        await this.companyRepository.getCompanyByName(companyName);
      if (!existingCompany || existingCompany.isVerified === false) {
        res.status(404).json({ errors: ['Company not found or not verified'] });
        return;
      }

      if (existingCompany.ownerId !== req.user?.id) {
        res.status(403).json({
          errors: ['You are not authorized to create jobs for this company'],
        });
        return;
      }

      const jobData = {
        ...result.data,
        companyId: existingCompany.id,
      };

      const createdJob = await this.jobRepository.createJob(jobData);
      res.status(201).send(createdJob);
    } catch (error) {
      console.error('Error creating job:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async updateJob(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = parseId(id);

      const existingJob = await this.jobRepository.getJobById(validatedId);
      if (!existingJob) {
        res.status(404).json({ errors: ['Job not found'] });
        return;
      }
      const companyName = existingJob.companyId;
      const existingCompany =
        await this.companyRepository.getCompanyByName(companyName);
      if (existingCompany?.ownerId !== req.user?.id) {
        res.status(403).json({
          errors: ['You are not authorized to update job for this company'],
        });
        return;
      }
      const result = validateRequest(updateJobSchema, req.body);
      if (!result.success) {
        console.error('Validation error:', result.error);
        res.status(400).json({ errors: result.error });
        return;
      }
      const updatedJob = await this.jobRepository.updateJob(
        validatedId,
        result.data,
      );
      res.status(200).send(updatedJob);
    } catch (error) {
      console.error('Error updating job:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async deleteJob(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = parseId(id);
      const existingJob = await this.jobRepository.getJobById(validatedId);
      if (!existingJob) {
        res.status(404).json({ errors: ['job not found'] });
        return;
      }
      const companyName = existingJob.companyId;
      const existingCompany =
        await this.companyRepository.getCompanyByName(companyName);
      if (existingCompany?.ownerId !== req.user?.id) {
        res.status(403).json({
          errors: ['You are not authorized to delete job for this company'],
        });
        return;
      }
      await this.jobRepository.deleteJob(id);
      res.status(204).send({});
    } catch (error) {
      console.error('Error deleting job:', error);
      res.status(500).json({ errors: [error] });
    }
  }
}
