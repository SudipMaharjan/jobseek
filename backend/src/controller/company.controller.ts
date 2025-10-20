import { Request, Response } from 'express';
import { parseId } from '../utils/id-parser';

import type { CompanyRepository } from '../database/repository/company.repository';
import {
  companyRegistrationSchema,
  updateCompanySchema,
} from '@shared/schemas/company/companyRegistration';
import { validateRequest } from '@shared/schemas';

export class CompanyController {
  constructor(private readonly companyRepository: CompanyRepository) {}

  async getCompanies(req: Request, res: Response): Promise<void> {
    try {
      const companies = await this.companyRepository.getCompany();
      res.send(companies);
    } catch (error) {
      console.error('Error fetching companies:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async getCompaniesByOwnerId(req: Request, res: Response): Promise<void> {
    try {
      const ownerId = req.user?.id;
      if (!ownerId) {
        res.status(401).send({ errors: 'User not authenticated' });
        return;
      }
      const companies =
        await this.companyRepository.getCompaniesByOwnerId(ownerId);
      if (!companies) {
        res.status(404).send({ errors: 'No compnies found for the user' });
        return;
      }
      res.send(companies);
    } catch (error) {
      console.error('Error fetching company by owner ID:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async getJobsForUserCompanies(req: Request, res: Response): Promise<void> {
    try {
      const ownerId = req.user?.id;
      if (!ownerId) {
        res.status(401).send({ errors: 'User not authenticated' });
        return;
      }

      const companies =
        await this.companyRepository.getCompaniesByOwnerId(ownerId);

      const allJobs = [];
      //not sure if this is a good way to do it but for now lets just go with this
      for (const company of companies) {
        const jobs = await this.companyRepository.getJobsForCompany(company.id);
        const jobsWithCompanyInfo = jobs.map((job) => ({
          ...job,
          companyName: company.companyName,
          companyId: company.id,
        }));
        allJobs.push(...jobsWithCompanyInfo);
      }

      res.send(allJobs);
    } catch (error) {
      console.error('Error fetching jobs for user companies:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async getJobsForSpecificCompany(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = parseId(id);
      const ownerId = req.user?.id;

      if (!ownerId) {
        res.status(401).send({ errors: 'User not authenticated' });
        return;
      }

      const company = await this.companyRepository.getCompanyById(validatedId);
      if (!company) {
        res.status(404).send({ errors: 'Company not found' });
        return;
      }

      if (company.ownerId !== ownerId) {
        res.status(403).send({
          errors:
            'Access denied. You can only view jobs for your own companies.',
        });
        return;
      }

      //get all jobs for this company
      const jobs = await this.companyRepository.getJobsForCompany(validatedId);
      const jobsWithCompanyInfo = jobs.map((job) => ({
        ...job,
        companyName: company.companyName,
        companyId: company.id,
      }));

      res.send(jobsWithCompanyInfo);
    } catch (error) {
      console.error('Error fetching jobs for specific company:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async getCompanyById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = parseId(id);
      const company = await this.companyRepository.getCompanyById(validatedId);
      if (!company) {
        res.status(404).send({ errors: 'Company not found' });
        return;
      }
      res.send(company);
    } catch (error) {
      console.error('Error fetching company by ID:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async getCompanyByName(req: Request, res: Response): Promise<void> {
    try {
      const { companyName } = req.params;
      const company =
        await this.companyRepository.getCompanyByName(companyName);
      if (!company) {
        res.status(404).send({ errors: 'Company not found' });
        return;
      }
      res.send(company);
    } catch (error) {
      console.error('Error fetching company by name:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async createCompany(req: Request, res: Response): Promise<void> {
    try {
      const result = validateRequest(companyRegistrationSchema, req.body);
      if (!result.success) {
        console.error('Validation error:', result.error);
        res.status(400).json({ errors: result.error });
        return;
      }
      const existingCompany = await this.companyRepository.getCompanyByName(
        result.data.companyName,
      );
      if (existingCompany) {
        res
          .status(400)
          .send({ errors: ['Company with this name already exists'] });
        return;
      }
      const companyData = { ...result.data, ownerId: req.user?.id };
      const createdCompany =
        await this.companyRepository.createCompany(companyData);
      res.status(201).send(createdCompany);
    } catch (error) {
      console.error('Error creating company:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async updateCompany(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = parseId(id);

      // check if the company exists
      const existingCompany =
        await this.companyRepository.getCompanyById(validatedId);
      if (!existingCompany) {
        res.status(404).send({ errors: 'Company not found' });
        return;
      }

      const result = validateRequest(updateCompanySchema, req.body);
      if (!result.success) {
        console.error('Validation error:', result.error);
        res.status(400).json({ errors: result.error });
        return;
      }
      const updatedCompany = await this.companyRepository.updateCompany(
        validatedId,
        result.data,
      );
      res.send(updatedCompany);
    } catch (error) {
      console.error('Error updating company:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async deleteCompany(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = parseId(id);

      // check if the company exists
      const existingCompany =
        await this.companyRepository.getCompanyById(validatedId);
      if (!existingCompany) {
        res.status(404).send({ errors: 'Company not found' });
        return;
      }

      const deletedCompany =
        await this.companyRepository.deleteCompany(validatedId);
      res.send(deletedCompany);
    } catch (error) {
      console.error('Error deleting company:', error);
      res.status(500).json({ errors: [error] });
    }
  }
}
