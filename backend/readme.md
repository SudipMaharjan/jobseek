# FWE-SS-25-Team_AB Backend

This is the backend service for the FWE-SS-25-Team_AB project.

 # Project structure
 
 ```bash
  backend/
  ├── **test**/           # Test files and test configuration
  ├── db/                 # Database configuration and migrations
  │ ├── migrations/       # Database migration files
  │ ├── schema.ts         # Database schema definition
  │ └── index.ts          # DB conn entry point
  │ └── ...
  ├── src/                # Source code
  │ ├── controllers/      # Request handlers
  │ ├── middleware/       # Express middleware
  │ ├── routes/           # API route definitions
  │ ├── types/            # TypeScript type definitions
  │ ├── lib/              # Utility functions and helpers
  │ └── app.ts            # Express application setup
  ├── .env                # Environment variables (not in version control)
  ├── drizzle.config.ts   # Drizzle ORM configuration
  ├── jest.config.js      # Jest testing configuration
  ├── package.json        # NPM package configuration
  ├── tsconfig.json       # TypeScript configuration
  └── README.md           # Project documentation
 ```

## Tech Stack

- Node.js with Express.js
- TypeScript for backend development
- Postgresql with Drizzle ORM
- JWT for authentication
- Multer for file uploads
- Docker for database containerization

## Getting Started

1. **Clone the repository:**

   ```bash
   git clone https://code.fbi.h-da.de/strokuink/team_ab-fwe.git
   cd backend
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Get Google client id and secret here:**

   ```bash
   https://console.cloud.google.com/
   ```

4. **Create a project and get database url or use the docker container:**

   ```bash
   https://neon.com/
   ```

5. **Add port, database url, jwt secret and weather API key in .env file**

   ```bash
   PORT=4000
   DATABase_URL=
   JWT_ACCESS_SECRET=Y3ENPeUZytfd5ReL5e4Yb92azjUMNmC8
   JWT_REFRESH_SECRET=5e9f2a8b1d4c7f3a6b9e0d1c2a5b8d3we
   BACKEND_API_URL=http://localhost:4000/api

   GOOGLE_CLIENT_ID=
   GOOGLE_CLIENT_SECRET=
   ```

6. **Setup database- start the docker:**

   ```bash
   docker compose up -d
   ```

7. **Run the server:**
   ```bash
   npm run dev
   ```

## Features for Authentication:

1. **Register user:**

   ```bash
   this.router.post(
     '/auth/register',
     this.authController.registerUser.bind(this.authController),
   );
   ```

2. **Login user:**

   ```bash
   this.router.post(
     '/auth/login',
     this.authController.loginUser.bind(this.authController),
   );
   ```

3. **Get Users- get all users:**

   ```bash
   this.router.get(
     '/auth/user',
     this.authController.getCurrentUser.bind(this.authController),
   );
   ```

4. **Refresh accesstoken:**

   ```bash
   this.router.post(
     '/auth/refresh',
     this.authController.refreshAccessToken.bind(this.authController),
   );
   ```

5. **Login Oauth- login with google:**

   ```bash
   this.router.post(
     '/auth/oauth/login',
     this.authController.oauthLogin.bind(this.authController),
   );
   ```

6. **Register Oauth- register with google:**

   ```bash
   this.router.post(
     '/auth/oauth/register',
     this.authController.oauthRegister.bind(this.authController),
   );
   ```

## Features for application:

1. **Get all Application sent by a user:**

   ```bash
   this.router.get(
     '/user/applications',
     verifyAccess,
     this.applicationController.getUserApplications.bind(
       this.applicationController,
     ),
   );
   ```

2. **Get all Applications:**

   ```bash
   this.router.get(
     '/applications',
     verifyAccess,
     this.applicationController.getApplications.bind(
       this.applicationController,
     ),
   );
   ```

3. **Get application by id:**

   ```bash
   this.router.get(
     '/applications/:id',
     this.applicationController.getApplicationById.bind(
       this.applicationController,
     ),
   );
   ```

4. **Send Application for a job:**

   ```bash
   this.router.post(
     '/applications',
     verifyAccess,
     this.applicationController.createApplication.bind(
       this.applicationController,
     ),
   );
   ```

5. **Edit an Application:**

   ```bash
   this.router.put(
     '/applications/:id',
     verifyAccess,
     this.applicationController.updateApplication.bind(
       this.applicationController,
     ),
   );
   ```

6. **Delete an Application:**

   ```bash
    this.router.delete(
     '/applications/:id',
     verifyAccess,
     this.applicationController.deleteApplication.bind(
       this.applicationController,
     ),
   );
   ```

7. **Get application details of an application:**
   ```bash
   this.router.get(
     '/applications/:id/details',
     verifyAccess,
     this.applicationController.getApplicationWithHistory.bind(
       this.applicationController,
     ),
   );
   ```

## Features for company application management:

1. **get all application in the company:**

   ```bash
   this.router.delete(
     '/applications/:id',
     verifyAccess,
     this.applicationController.deleteApplication.bind(
       this.applicationController,
     ),
   );
   ```

2. **get stats of applications:**

   ```bash
   this.router.get(
     '/companies/:companyId/applications/stats',
     verifyAccess,
     this.applicationController.getCompanyApplicationStats.bind(
       this.applicationController,
     ),
   );
   ```

3. **get all applications for a job:**

   ```bash
   this.router.get(
     '/jobs/:jobId/applications',
     verifyAccess,
     this.applicationController.getJobApplicationsForEmployer.bind(
       this.applicationController,
     ),
   );
   ```

4. **change status of an applications for a job:**
   ```bash
   this.router.put(
     '/applications/:applicationId/status',
     verifyAccess,
     this.applicationController.updateApplicationStatus.bind(
       this.applicationController,
     ),
   );
   ```

## Features for jobs:

1. **get all jobs:**

   ```bash
   this.router.get(
     '/jobs',
     this.jobController.getJobs.bind(this.jobController),
   );
   ```

2. **get job by id:**

   ```bash
   this.router.get(
     '/jobs/:id',
     this.jobController.getJobById.bind(this.jobController),
   );
   ```

3. **add jobs to user's company:**

   ```bash
   this.router.post(
     '/jobs',
     this.jobController.createJob.bind(this.jobController),
   );
   ```

4. **update existing job:**

   ```bash
   this.router.put(
     '/jobs/:id',
     this.jobController.updateJob.bind(this.jobController),
   );
   ```

5. **delete a job:**
   ```bash
   this.router.delete(
     '/jobs/:id',
     this.jobController.deleteJob.bind(this.jobController),
   );
   ```

4. **get all saved jobs:**
   ```bash
   this.router.get(
      '/saved-jobs',
      verifyAccess,
      this.savedJobController.getSavedJobs.bind(this.savedJobController),
    );
   ```

4. **save a job:**
   ```bash
    this.router.post(
      '/saved-jobs',
      verifyAccess,
      this.savedJobController.saveJob.bind(this.savedJobController),
    );
   ```

4. **unsave a job:**
   ```bash
    this.router.delete(
      '/saved-jobs/:id',
      verifyAccess,
      this.savedJobController.unsaveJob.bind(this.savedJobController),
    );
   ```

## Features for company:

1. **get all companies:**

   ```bash
   this.router.get(
     '/companies',
     this.companyController.getCompanies.bind(this.companyController),
   );
   ```

2. **get all company owner by the user:**

   ```bash
   this.router.get(
     '/user/companies',
     this.companyController.getCompaniesByOwnerId.bind(this.companyController),
   );
   ```

3. **get all jobs in the company of user:**

   ```bash
   this.router.get(
     '/companies/jobs',
     this.companyController.getJobsForUserCompanies.bind(
       this.companyController,
     ),
   );
   ```

4. **get jobs for specific company:**

   ```bash
   this.router.get(
     '/companies/:id/jobs',
     this.companyController.getJobsForSpecificCompany.bind(
       this.companyController,
     ),
   );
   ```

5. **get job analytics:**

   ```bash
   this.router.get(
     '/companies/jobs/:id/analytics',
     this.analyticsController.getJobAnalytics.bind(this.analyticsController),
   );
   ```

6. **get company by id:**

   ```bash
   this.router.get(
     '/companies/:id',
     this.companyController.getCompanyById.bind(this.companyController),
   );
   ```

7. **register a company:**
   ```bash
   this.router.post(
     '/companies/register',
     this.companyController.createCompany.bind(this.companyController),
   );
   ```
8. **edit existing company:**

   ```bash
    this.router.put(
     '/companies/:id',
     this.companyController.updateCompany.bind(this.companyController),
   );
   ```

9. **delete company:**
   ```bash
    this.router.delete(
     '/companies/:id',
     this.companyController.deleteCompany.bind(this.companyController),
   );
   ```

## Features for admin:

1. **get all companies:**

   ```bash
    this.router.get(
     '/admin/companies/all',
     verifyAccess,
     this.adminController.getAllCompanies.bind(this.adminController),
   );
   ```

2. **get all companies pending to be verified:**

   ```bash
    this.router.get(
     '/admin/companies/pending',
     verifyAccess,
     this.adminController.getPendingCompanies.bind(this.adminController),
   );
   ```

3. **verify a company:**

   ```bash
    this.router.put(
     '/admin/companies/:id/verify',
     verifyAccess,
     this.adminController.verifyCompany.bind(this.adminController),
   );
   ```

4. **get all active Users:**

   ```bash
    this.router.get(
     '/admin/users',
     verifyAccess,
     this.adminController.getAllUsers.bind(this.adminController),
   );
   ```

5. **promote a user- change role of user to higher role (eg. to admin):**

   ```bash
    this.router.put(
     '/admin/users/promote',
     verifyAccess,
     this.adminController.promoteUser.bind(this.adminController),
   );
   ```

6. **batch promote- promote multiple users at once:**
   ```bash
    this.router.put(
     '/admin/users/batch-promote',
     verifyAccess,
     this.adminController.batchPromoteUsers.bind(this.adminController),
   );
   ```
