import { Request, Response } from 'express';
import { parseId } from '../utils/id-parser';
import { z } from 'zod';
import { validateRequest } from '@shared/schemas/index';
import { SavedJobRepository } from '../database/repository/savedJobs.repository';

export class SavedJobController {
  constructor(private readonly savedJobRepository: SavedJobRepository) {}

  async getSavedJobs(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(400).json({ errors: ['User not logged in'] });
        return;
      }
      const savedJobs = await this.savedJobRepository.getSavedJobs(userId);
      res.send(savedJobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async saveJob(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(400).json({ errors: ['User not logged in'] });
        return;
      }
      const { jobId } = req.body;
      if (!jobId) {
        res.status(400).json({ errors: ['Job not found'] });
        return;
      }
      const savedJob = await this.savedJobRepository.saveJob({ userId, jobId });
      res.status(201).json(savedJob);
    } catch (error) {
      console.error('Error creating job:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async unsaveJob(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validatedId = parseId(id);
      const unsavedJob = await this.savedJobRepository.unsaveJob(validatedId);
      if (!unsavedJob) {
        console.log('Saved job not found');
        res.status(404).json({ errors: ['Saved job not found'] });
        return;
      }
      res.status(204).send({});
    } catch (error) {
      console.error('Error unsaving job:', error);
      res.status(500).json({ errors: [error] });
    }
  }
}
