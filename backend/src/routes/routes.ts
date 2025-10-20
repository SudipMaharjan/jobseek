import { Router } from 'express';

import { AuthController } from '../controller/auth.controller';
import { JobController } from '../controller/job.controller';
import { HealthController } from '../controller/health.controller';
import { ApplicationController } from '../controller/application.controller';
import { CompanyController } from '../controller/company.controller';
import { AnalyticsController } from '../controller/analytics.controller';
import { verifyAccess } from '../middleware/auth.middleware';
import { UploadController } from '../controller/upload.controller';
import { AdminController } from '../controller/admin.controller';
import { SavedJobController } from '../controller/savedJobs.controller';
import { upload } from '../middleware/upload.middleware';

export class Routes {
  private router: Router;

  constructor(
    private readonly authController: AuthController,
    private readonly healthController: HealthController,
    private readonly applicationController: ApplicationController,
    private readonly jobController: JobController,
    private readonly companyController: CompanyController,
    private readonly analyticsController: AnalyticsController,
    private readonly uploadController: UploadController,
    private readonly savedJobController: SavedJobController,
    private readonly adminController: AdminController,
  ) {
    this.router = Router();
    this.initializeRoutes();
  }

  /**
   * Initializes the routes for the application.
   * ?.bind(this.authController.) ensures that 'this' inside the controller method refers to the controller instance rather than Express's context
   */
  private initializeRoutes(): void {
    //auth routes
    this.router.post(
      '/auth/register',
      this.authController.registerUser.bind(this.authController),
    );
    this.router.post(
      '/auth/login',
      this.authController.loginUser.bind(this.authController),
    );
    this.router.get(
      '/auth/user',
      this.authController.getCurrentUser.bind(this.authController),
    );
    this.router.post(
      '/auth/refresh',
      this.authController.refreshAccessToken.bind(this.authController),
    );
    this.router.post(
      '/auth/oauth/login',
      this.authController.oauthLogin.bind(this.authController),
    );
    this.router.post(
      '/auth/oauth/register',
      this.authController.oauthRegister.bind(this.authController),
    );
    this.router.get(
      '/auth/google',
      this.authController.googleAuth.bind(this.authController),
    );
    this.router.get(
      '/auth/google/callback',
      this.authController.googleCallback.bind(this.authController),
    );
    this.router.get(
      '/auth/linkedin',
      this.authController.linkedinAuth.bind(this.authController),
    );
    this.router.get(
      '/auth/linkedin/callback',
      this.authController.linkedinCallback.bind(this.authController),
    );

    //health routes
    this.router.get(
      '/health',
      this.healthController.getHealthStatus.bind(this.healthController),
    );

    //application routes for job seekers
    this.router.get(
      '/applications',
      verifyAccess,
      this.applicationController.getApplications.bind(
        this.applicationController,
      ),
    );
    this.router.get(
      '/applications/:id',
      this.applicationController.getApplicationById.bind(
        this.applicationController,
      ),
    );
    this.router.post(
      '/applications',
      verifyAccess,
      this.applicationController.createApplication.bind(
        this.applicationController,
      ),
    );
    this.router.put(
      '/applications/:id',
      verifyAccess,
      this.applicationController.updateApplication.bind(
        this.applicationController,
      ),
    );
    this.router.delete(
      '/applications/:id',
      verifyAccess,
      this.applicationController.deleteApplication.bind(
        this.applicationController,
      ),
    );
    this.router.get(
      '/user/applications',
      verifyAccess,
      this.applicationController.getUserApplications.bind(
        this.applicationController,
      ),
    );
    this.router.get(
      '/applications/:id/details',
      verifyAccess,
      this.applicationController.getApplicationWithHistory.bind(
        this.applicationController,
      ),
    );

    //company application management routes for employers
    this.router.get(
      '/companies/:companyId/applications',
      verifyAccess,
      this.applicationController.getCompanyApplications.bind(
        this.applicationController,
      ),
    );
    this.router.get(
      '/companies/:companyId/applications/stats',
      verifyAccess,
      this.applicationController.getCompanyApplicationStats.bind(
        this.applicationController,
      ),
    );
    this.router.get(
      '/jobs/:jobId/applications',
      verifyAccess,
      this.applicationController.getJobApplicationsForEmployer.bind(
        this.applicationController,
      ),
    );
    this.router.put(
      '/applications/:applicationId/status',
      verifyAccess,
      this.applicationController.updateApplicationStatus.bind(
        this.applicationController,
      ),
    );

    //job routes
    this.router.get(
      '/jobs',
      this.jobController.getJobs.bind(this.jobController),
    );
    this.router.get(
      '/jobs/:id',
      this.jobController.getJobById.bind(this.jobController),
    );
    this.router.post(
      '/jobs',
      this.jobController.createJob.bind(this.jobController),
    );
    this.router.put(
      '/jobs/:id',
      this.jobController.updateJob.bind(this.jobController),
    );
    this.router.delete(
      '/jobs/:id',
      this.jobController.deleteJob.bind(this.jobController),
    );

    //company routes
    //this.router.use('/companies', verifyAccess); //global protections for all companies routes

    this.router.get(
      '/companies',
      this.companyController.getCompanies.bind(this.companyController),
    );
    this.router.get(
      '/user/companies',
      this.companyController.getCompaniesByOwnerId.bind(this.companyController),
    );

    this.router.get(
      '/companies/jobs',
      this.companyController.getJobsForUserCompanies.bind(
        this.companyController,
      ),
    );
    this.router.get(
      '/companies/:id/jobs',
      this.companyController.getJobsForSpecificCompany.bind(
        this.companyController,
      ),
    );

    this.router.get(
      '/companies/jobs/:id/analytics',
      this.analyticsController.getJobAnalytics.bind(this.analyticsController),
    );

    this.router.get(
      '/companies/:id',
      this.companyController.getCompanyById.bind(this.companyController),
    );
    this.router.post(
      '/companies/register',
      this.companyController.createCompany.bind(this.companyController),
    );
    this.router.put(
      '/companies/:id',
      this.companyController.updateCompany.bind(this.companyController),
    );
    this.router.delete(
      '/companies/:id',
      this.companyController.deleteCompany.bind(this.companyController),
    );

    //upload route
    this.router.post(
      '/upload',
      upload.single('file'),
      this.uploadController.uploadFile.bind(this.uploadController),
    );

    //admin routes
    this.router.get(
      '/admin/companies/all',
      verifyAccess,
      this.adminController.getAllCompanies.bind(this.adminController),
    );
    this.router.get(
      '/admin/companies/pending',
      verifyAccess,
      this.adminController.getPendingCompanies.bind(this.adminController),
    );
    this.router.put(
      '/admin/companies/:id/verify',
      verifyAccess,
      this.adminController.verifyCompany.bind(this.adminController),
    );
    this.router.get(
      '/admin/users',
      verifyAccess,
      this.adminController.getAllUsers.bind(this.adminController),
    );
    this.router.put(
      '/admin/users/promote',
      verifyAccess,
      this.adminController.promoteUser.bind(this.adminController),
    );
    this.router.put(
      '/admin/users/batch-promote',
      verifyAccess,
      this.adminController.batchPromoteUsers.bind(this.adminController),
    );

    //saved jobs routes
    this.router.get(
      '/saved-jobs',
      verifyAccess,
      this.savedJobController.getSavedJobs.bind(this.savedJobController),
    );
    this.router.post(
      '/saved-jobs',
      verifyAccess,
      this.savedJobController.saveJob.bind(this.savedJobController),
    );
    this.router.delete(
      '/saved-jobs/:id',
      verifyAccess,
      this.savedJobController.unsaveJob.bind(this.savedJobController),
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}
