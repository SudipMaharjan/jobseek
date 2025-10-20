import { App } from './app';
import { ENV } from './config/env.config';
import { AuthController } from './controller/auth.controller';
import { JobController } from './controller/job.controller';
import { HealthController } from './controller/health.controller';
import { ApplicationController } from './controller/application.controller';
import { CompanyController } from './controller/company.controller';
import { AnalyticsController } from './controller/analytics.controller';
import { AdminController } from './controller/admin.controller';
import { Database, db } from './database';
import { JobRepository } from './database/repository/job.repository';
import { ApplicationRepository } from './database/repository/application.repository';
import { UserRepository } from './database/repository/user.repository';
import { CompanyRepository } from './database/repository/company.repository';
import { RefreshTokenRepository } from './database/repository/refreshToken.repository';
import { SavedJobRepository } from './database/repository/savedJobs.repository';
import { Routes } from './routes/routes';
import { Server } from './server';
import { Jwt } from './utils/jwt';
import { PasswordHasher } from './utils/password-hasher';
import { UploadController } from './controller/upload.controller';
import { SavedJobController } from './controller/savedJobs.controller';
import { ApplicationStatusHistoryRepository } from './database/repository/applicationStatusHistory.repository';

export const DI = {} as {
  app: App;
  db: Database;
  server: Server;
  routes: Routes;
  repositories: {
    job: JobRepository;
    user: UserRepository;
    application: ApplicationRepository;
    company: CompanyRepository;
    applicationStatusHistory: ApplicationStatusHistoryRepository;
    savedJob: SavedJobRepository;
    refreshToken: RefreshTokenRepository;
  };
  controllers: {
    auth: AuthController;
    job: JobController;
    health: HealthController;
    application: ApplicationController;
    company: CompanyController;
    analytics: AnalyticsController;
    upload: UploadController;
    adminApproval: AdminController;
    savedJobs: SavedJobController;
  };
  utils: {
    passwordHasher: PasswordHasher;
    jwt: Jwt;
  };
};

export function initializeDependencyInjection() {
  // Initialize database
  DI.db = db;

  // Initialize utils
  DI.utils = {
    passwordHasher: new PasswordHasher(10),
    jwt: new Jwt(
      ENV.JWT_ACCESS_SECRET,
      ENV.JWT_REFRESH_SECRET,
      {
        expiresIn: 3600, // Access token in s: expires in 1 hour
        issuer: 'http://fwe.auth',
      },
      {
        expiresIn: 604800, // Refresh token in s: 7 days
        issuer: 'http://fwe.auth',
      },
    ),
  };

  // Initialize repositories
  DI.repositories = {
    job: new JobRepository(DI.db),
    user: new UserRepository(DI.db, DI.utils.passwordHasher),
    application: new ApplicationRepository(DI.db),
    company: new CompanyRepository(DI.db),
    applicationStatusHistory: new ApplicationStatusHistoryRepository(DI.db),
    refreshToken: new RefreshTokenRepository(DI.db),
    savedJob: new SavedJobRepository(DI.db),
  };

  // Initialize controllers
  DI.controllers = {
    auth: new AuthController(
      DI.repositories.user,
      DI.repositories.refreshToken,
      DI.utils.passwordHasher,
      DI.utils.jwt,
    ),
    job: new JobController(DI.repositories.job, DI.repositories.company),
    health: new HealthController(),
    application: new ApplicationController(
      DI.repositories.application,
      DI.repositories.applicationStatusHistory,
      DI.repositories.company,
    ),
    company: new CompanyController(DI.repositories.company),
    analytics: new AnalyticsController(
      DI.repositories.job,
      DI.repositories.application,
      DI.repositories.company,
    ),
    upload: new UploadController(),
    adminApproval: new AdminController(
      DI.repositories.company,
      DI.repositories.user,
    ),
    savedJobs: new SavedJobController(DI.repositories.savedJob),
  };

  // Initialize routes
  DI.routes = new Routes(
    DI.controllers.auth,
    DI.controllers.health,
    DI.controllers.application,
    DI.controllers.job,
    DI.controllers.company,
    DI.controllers.analytics,
    DI.controllers.upload,
    DI.controllers.savedJobs,
    DI.controllers.adminApproval,
  );

  // Initialize app
  DI.app = new App(DI.routes);
  DI.server = new Server(DI.app, ENV);
}
