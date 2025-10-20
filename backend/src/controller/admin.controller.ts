import { Request, Response } from 'express';
import { parseId } from '../utils/id-parser';
import {
  validateRequest,
  batchPromoteUserSchema,
  promoteUserSchema,
} from '@shared/schemas';
import type { CompanyRepository } from '../database/repository/company.repository';
import type { UserRepository } from '../database/repository/user.repository';

export class AdminController {
  constructor(
    private readonly companyRepository: CompanyRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async getPendingCompanies(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Invalid user id' });
        return;
      }
      const user = await this.userRepository.getUserById(userId);
      if (!user || user.role !== 'admin') {
        res
          .status(403)
          .json({ error: 'Forbidden: Only admin can view pending companies' });
        return;
      }
      const companies = await this.companyRepository.getCompany();
      const pendingCompanies = companies.filter(
        (company) => !company.isVerified,
      );
      res.status(200).json(pendingCompanies);
    } catch (error) {
      console.error('Error fetching pending companies:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async verifyCompany(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Invalid user id' });
        return;
      }
      const user = await this.userRepository.getUserById(userId);
      if (!user || user.role !== 'admin') {
        res
          .status(403)
          .json({ error: 'Forbidden: Only admin can verify company' });
        return;
      }

      const companyId = parseId(req.params.id);
      if (!companyId) {
        res.status(400).json({ error: 'Invalid company ID' });
        return;
      }
      const company = await this.companyRepository.getCompanyById(companyId);
      if (!company) {
        res.status(404).json({ error: 'Company not found' });
        return;
      }
      if (company.isVerified) {
        res.status(400).json({ error: 'Company is already verified' });
        return;
      }
      const verifiedCompany =
        await this.companyRepository.verifyCompany(companyId);
      res.status(200).json(verifiedCompany);
    } catch (error) {
      console.error('Analytics error:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Invalid user id' });
        return;
      }

      const user = await this.userRepository.getUserById(userId);
      if (!user || user.role !== 'admin') {
        res
          .status(403)
          .json({ error: 'Forbidden: Only admin can view all users' });
        return;
      }

      const users = await this.userRepository.getAllUsers();
      res.status(200).json(users);
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async promoteUser(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Invalid user id' });
        return;
      }
      const user = await this.userRepository.getUserById(userId);
      if (!user || user.role !== 'admin') {
        res
          .status(403)
          .json({ error: 'Forbidden: Only admin can promote users' });
        return;
      }

      const result = validateRequest(promoteUserSchema, req.body);
      if (!result.success) {
        res.status(400).json({ error: result.error });
        return;
      }

      const targetUser = await this.userRepository.getUserByEmail(
        result.data.email,
      );
      if (!targetUser) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      if (targetUser.id === userId) {
        res.status(400).json({ error: 'You cannot change your own role' });
        return;
      }

      const updatedUser = await this.userRepository.updateUserRole(
        result.data.email,
        result.data.role,
      );

      res.status(200).json({
        message: 'User role updated successfully',
        user: updatedUser[0],
      });
    } catch (error) {
      console.error('Error promoting user:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async batchPromoteUsers(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Invalid user id' });
        return;
      }

      const user = await this.userRepository.getUserById(userId);
      if (!user || user.role !== 'admin') {
        res
          .status(403)
          .json({ error: 'Forbidden: Only admin can promote users' });
        return;
      }

      const result = validateRequest(batchPromoteUserSchema, req.body);
      if (!result.success) {
        res.status(400).json({ error: result.error });
        return;
      }

      const selfUpdate = result.data.updates.find(
        (update) => update.id === userId,
      );
      if (selfUpdate) {
        res.status(400).json({ error: 'You cannot change your own role' });
        return;
      }

      const updatedUsers = await this.userRepository.batchUpdateUserRoles(
        result.data.updates,
      );

      res.status(200).json({
        message: `${updatedUsers.length} users updated successfully`,
        users: updatedUsers,
      });
    } catch (error) {
      console.error('Error batch promoting users:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async getAllCompanies(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Invalid user id' });
        return;
      }
      const user = await this.userRepository.getUserById(userId);
      if (!user || user.role !== 'admin') {
        res
          .status(403)
          .json({ error: 'Forbidden: Only admin can view all companies' });
        return;
      }
      const companies = await this.companyRepository.getCompany();
      res.status(200).json(companies);
    } catch (error) {
      console.error('Error fetching all companies:', error);
      res.status(500).json({ errors: [error] });
    }
  }
}
