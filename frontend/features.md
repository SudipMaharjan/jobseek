# Frontend Features Available

### Authentication & User Management

- User Registration (traditional + OAuth placeholders)
- User Login (traditional + OAuth placeholders)
- Forgot Password flow (incomplete)
- User Profile page
- Authentication protection on all pages

### Job Search & Discovery

- Job listings page with search and filters
- Job detail pages
- Filter by: Field, Type, Location
- Search by: Title, Company, Description

### Job Application Process

- Apply to jobs with resume upload
- Cover letter (text or file upload)
- File upload validation (PDF, DOC, DOCX)
- Application status tracking

### Application Management

- "My Applications" dashboard
- Application status tracker (Applied → Reviewing → Interviewed → Accepted/Rejected)
- Application history timeline
- Withdraw applications
- Application statistics

### Company Management

- Company registration with logo upload
- Job posting with preview
- Job management dashboard
- Edit existing jobs
- Job analytics with application metrics
- Delete jobs

### UI/UX Components

- Toast notifications system
- Loading spinners
- Responsive design
- Modern UI with Tailwind CSS
- Modal dialogs

## Frontend API Endpoints (BFF)

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout
- `POST /api/auth/forgot-password` - Password reset
- `POST /api/auth/reset-password` - Reset password

### Jobs

- `GET /api/jobs` - Get all jobs with filters
- `GET /api/jobs/[id]` - Get job details
- `PUT /api/jobs/[id]` - Update job
- `DELETE /api/jobs/[id]` - Delete job

### Applications

- `POST /api/applications` - Submit application
- `GET /api/user/applications` - Get user's applications
- `GET /api/applications/[id]/details` - Get application details with history

### Company Management

- `POST /api/company/register` - Register company
- `GET /api/user/company` - Get user's companies
- `POST /api/company/post` - Post new job
- `GET /api/company/jobs` - Get company's jobs
- `GET /api/company/jobs/[id]/analytics` - Get job analytics

### File Upload

- `POST /api/upload` - Upload files (resume, cover letter, company logo)

## Technical Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Validation**: Zod schemas (shared between frontend and backend)
- **Authentication**: JWT tokens
- **File Upload**: Multer with local storage
