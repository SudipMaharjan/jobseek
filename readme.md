# JobSeek - Job Board Platform

A job board and recruiting platform built with modern web technologies. It provides an interface for job seekers to discover opportunities and apply for positions, while enabling companies to post jobs and manage the recruitment process.

## Features

- **User Authentication** - Traditional login/register + OAuth (Google)
- **Job Search & Discovery** - Advanced filtering, search, and pagination
- **Application Management** - Complete application workflow with file uploads
- **Company Profiles** - Company registration, job posting, and applicant management
- **Real-time Features** - Live search, notifications, and status updates
- **Responsive Design** - Mobile-first approach with modern UI/UX

## Tech Stack

### Frontend

- **React 19** with **Next.js 15** (App Router)
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **React Hook Form** + **Zod** for form validation
- **Radix UI** for accessible components
- **JWT Authentication**

### Backend

- **Node.js** with **Express.js**
- **TypeScript** for backend development
- **PostgreSQL** with **Drizzle ORM**
- **JWT** for authentication
- **Multer** for file uploads
- **Docker** for database containerization

## Project Structure

```
team_ab-fwe/
├── frontend/
├── backend/
├── shared/             #shared types and utilities for both backend and frontend
├── README.md
└── .gitlab-ci.yml
```

## Prerequisites

Before running the application, ensure you have:

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **Docker** and **Docker Compose** (for database)
- **Git** for cloning the repository

## Quick Start

### 1. Clone the Repository

```bash
git clone https://code.fbi.h-da.de/strokuink/team_ab-fwe
cd team_ab-fwe
```

### 2. Start the Database

```bash
cd backend
docker-compose up -d
```

Wait for the PostgreSQL database to be ready (about 1 minute).

### 3. Setup Backend

```bash
#install dependencies
npm install

#create environment file
#edit .env with your configuration (see Backend Configuration below)

#run database migrations
npm run db:migrate

#start the backend server
npm run dev
```

The backend will be available at `http://localhost:4000`

### 4. Setup Frontend

```bash
#in a new terminal
cd frontend

#install dependencies
npm install

#create environment file
#edit .env with your configuration (see Frontend Configuration below)

#start the frontend server
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Configuration

### Backend Configuration (.env)

Create a `.env` file in the backend directory:

```bash
#database
DATABASE_URL=postgresql://job_user:securePassword321@localhost:5432/job_Db

#server
PORT=4000

#JWT Secrets (generate secure random strings)
JWT_ACCESS_SECRET=your-super-secure-access-secret-key-32-chars-min
JWT_REFRESH_SECRET=your-super-secure-refresh-secret-key-32-chars-min

#OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

#URLs
BACKEND_API_URL=http://localhost:4000/api
FRONTEND_URL=http://localhost:3000
```

### Frontend Configuration (.env)

Create a `.env` file in the frontend directory:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000/api
BACKEND_API_URL=http://localhost:4000/api
```

## Dev

### Backend

```bash
cd backend

#development with hot reload
npm run dev

#build for production
npm run build

#start production server
npm start

#database operations
npm run db:generate    #generate new migrations
npm run db:migrate     #apply migrations
```

### Frontend

```bash
cd frontend

#development with hot reload
npm run dev

#build for production
npm run build

#start production server
npm start

#linting
npm run lint
```

## Database Setup

The project uses PostgreSQL with Docker. The database configuration is in `backend/docker-compose.yml`:

- **Database**: job_Db
- **User**: job_user
- **Password**: securePassword321
- **Port**: 5432

### Manual Database Operations

```bash
#start database only
cd backend
docker-compose up -d

#stop database
docker-compose down

#reset database (removes all data)
docker-compose down -v
docker-compose up -d
```

## API Documentation

The backend provides a RESTful API. Some endpoints are as:

- **Authentication**: `/api/auth/*`
- **Jobs**: `/api/jobs/*`
- **Applications**: `/api/applications/*`
- **Company Management**: `/api/company/*`
- **File Upload**: `/api/upload`

For detailed API documentation, see `backend/README.md`.

## Frontend Features

The frontend includes features like:

- **Job Search**: Advanced filtering and search capabilities
- **User Dashboard**: Application tracking and profile management
- **Company Portal**: Job posting and applicant management
- **File Upload**: Resume and document handling
- **Responsive Design**: Works on all device sizes

For detailed frontend documentation, see `frontend/readme.md`.

## Project Status

- User Authentication (Traditional + OAuth setup)
- Job Search and Filtering
- Job Application System
- Company Management
- File Upload System
- Responsive Design
- API Integration
- OAuth Implementation (partial)
- Email Notifications (incomplete)
