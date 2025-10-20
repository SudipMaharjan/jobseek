## Overview for Frontend (https://awd-lac.vercel.app/auth/login)

This is the frontend for JobSeek, a job board and recruiting platform.
There is an intuitive and responsive user interface for job seekers to discover opportunities apply for positions and manage their applications while also enabling companies to post jobs and manage the recruitment process.

The application features user authentication, job search and filtering, application management, company profiles, and comprehensive analytics dashboards.

## Tech Stack:

- **React 19**
- **TypeScript**
- **Next.js 15** - React framework with server-side rendering and app directory routing
- **Tailwind CSS** - CSS framework for responsive design
- **Radix UI** - Component library primitives
- **React Hook Form** - Form management with validation
- **Zod** - Schema validation library integrated with React Hook Form
- **Lucide React** - Icon library
- **JWT Authentication** - Secure token-based authentication system

## Features

### Authentication & User Management

- **User Registration & Login**

  - Traditional email/password authentication
  - OAuth integration for Google
  - JWT token-based session management
  - Protected routes and authentication guards
  - (Incomplete) Forgot password flow with email reset

- **User Profiles**
  - Personal profile management
  - Resume upload and management
  - Application history tracking
  - Account settings and preferences

### Job Search & Discovery

- **Job Listings**

  - Job listings with pagination
  - Search functionality across titles, companies, and descriptions
  - Multi-criteria filtering (field, type, location, salary range)
  - Grid layout thats responsive along with job cards
  - Real-time search with debounced input

- **Job Details**
  - Detailed job description pages
  - Company information and branding
  - Application requirements and responsibilities
  - One-click apply functionality
  - Job sharing capabilities

### Job Application Process

- **Application Submission**

  - Resume upload (PDF, DOC, DOCX supported)
  - Cover letter submission (text input or file upload)
  - File validation and size limits
  - Application preview before submission
  - Instant confirmation and tracking

- **Application Management**
  - "My Applications" dashboard
  - Application status tracking (Applied → Reviewing → Interviewed → Accepted/Rejected)
  - Timeline view of application progress
  - Withdrawal of applications
  - Application statistics and analytics

### Company Management

- **Company Registration**

  - Company profile creation with logo upload
  - Verification system for legitimate companies
  - Company branding and description
  - Contact information management

- **Job Posting & Management**
  - Create and edit job postings
  - Job preview functionality
  - Job management dashboard
  - Application tracking per job
  - Job analytics with application metrics
  - Job deletion and archiving

### UI/UX Features

- **Responsive Design**

  - Adaptive layouts for phones, tablets, and desktops
  - Touch-friendly interface elements
  - Tried to optimized for various screen sizes

- **Interactive Components**
  - A nice toast notification system for user feedback
  - Loading spinners and skeleton screens
  - Modal dialogs for confirmations
  - Form validation with real-time feedback
  - Animations and transitions

## Requirements

For optimal development and deployment experience, ensure you have:

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **Backend API** running (see backend README.md(if present) for setup instructions)
- A web browser (I use Firefox but it was tested on Chromium based browsers as well)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://code.fbi.h-da.de/strokuink/team_ab-fwe
cd team_ab-fwe
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Environment Configuration

See the `env.example` file or follow the setup below.
Create a `.env` file in the frontend directory with the following variables:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000/api
BACKEND_API_URL=http://localhost:4000/api
```

### 4. Start the Development Server

```bash
# for development with hot reloading
npm run dev

# for production build and start
npm run start
```

The application will be available at [http://localhost:3000](http://localhost:3000).

## Project Structure

```
frontend/
├── public/                      # Static assets and resources
├── src/
│   ├── app/                     # Next.js app directory (pages and routes)
│   │   ├── (app)/               # Main app pages group
│   │   │   ├── auth/            # Authentication pages (login, register)
│   │   │   ├── jobs/            # Job-related pages (list, details, apply)
│   │   │   ├── my-applications/ # User application management
│   │   │   ├── company/         # Company pages and management
│   │   │   ├── profile/         # User profile pages
│   │   │   └── page.tsx         # Home page
│   │   ├── api/                 # API route handlers (BFF layer)
│   │   ├── globals.css          # Global CSS styles
│   │   └── layout.tsx           # Root layout with providers
│   ├── components/              # Reusable React components
│   │   ├── auth/                # Authentication components
│   │   ├── applications/        # Application-related components
│   │   ├── company/             # Company management components
│   │   ├── jobs/                # Job listing and detail components
│   │   ├── profile/             # User profile components
│   │   ├── layout/              # Layout components (navigation, etc.)
│   │   └── ui/                  # UI primitives and base components
│   ├── context/                 # React context providers
│   ├── hooks/                   # Custom React hooks
│   ├── lib/                     # Utility functions and helpers
│   ├── mock/                    # Mock data for development
│   ├── providers/               # React providers
│   ├── store/                   # Zustand store (if needed)
│   └── types/                   # TypeScript type definitions
├── .env.local                   # Environment variables
├── eslint.config.mjs            # ESLint configuration
├── next.config.ts               # Next.js configuration
├── package.json                 # Package configuration
├── postcss.config.js            # PostCSS configuration
├── tailwind.config.js           # Tailwind CSS configuration
└── tsconfig.json                # TypeScript configuration
```

## Key Components

### Authentication Components

#### TraditionalLogin / TraditionalRegister

Handles email/password authentication with form validation using React Hook Form and Zod schemas. Provides real-time validation feedback and error handling.

#### OAuthLogin / OAuthRegister

Manages OAuth authentication flows for third-party providers like Google and LinkedIn, with proper callback handling and token management.

### Job Management Components

#### JobList

Displays a responsive grid of job cards with search and filtering capabilities. Supports pagination and real-time search with debounced input for optimal performance.

#### JobCard

Individual job display component showing essential job information, company branding, and quick action buttons for viewing details and applying.

#### JobDetails

Comprehensive job detail view with full description, requirements, company information, and integrated application functionality.

### Application Components

#### JobApplicationForm

Complete application submission form with file upload capabilities, cover letter input, and validation. Handles multiple file formats and provides upload progress feedback.

#### ApplicationManager

Dashboard component for tracking application status, viewing application history, and managing submitted applications with timeline visualization.

### Company Components

#### CompanyProfile

Company information display and management, including logo upload, company description, and verification status indicators.

#### CompanyApplicationManager

Advanced component for companies to review, filter, and manage job applications with status updates and analytics.

### UI Components

#### Toast System

Global notification system providing success, error, and informational messages with auto-dismiss functionality and accessibility features.

#### LoadingSpinner

Consistent loading indicator used throughout the application for async operations and page transitions.

## API Integration

The frontend communicates with the backend through a custom API utility layer in `src/lib/api-utils.ts` that provides:

- **Type-safe API calls** with TypeScript interfaces
- **Automatic token management** for authenticated requests
- **Error handling** with user-friendly messages
- **Request/response interceptors** for logging and debugging

### BFF (Backend for Frontend) Layer

The application includes API routes in `src/app/api/` that serve as a BFF layer to proxy the request onto our backend service.
Some of the API routes are:

- **Authentication endpoints** (`/api/auth/*`)
- **Job management** (`/api/jobs/*`)
- **Application handling** (`/api/applications/*`)
- **File upload** (`/api/upload`)
- **Company management** (`/api/company/*`)
