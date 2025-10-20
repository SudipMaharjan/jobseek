import { ApplicationStatus } from './jobApplication.types';

export interface CompanyApplication {
  id: string;
  userId: string;
  jobId: string;
  applicantName: string;
  applicantEmail: string;
  status: ApplicationStatus;
  coverLetterUrl?: string;
  resumeUrl: string;
  createdAt: string;
  updatedAt: string;
  job?: {
    id: string;
    title: string;
    description: string;
    workLocation: string;
    type: string;
    field: string;
    salary?: string;
    company?: {
      id: string;
      companyName: string;
    };
  };
}

export interface CompanyApplicationStats {
  total: number;
  byStatus: Record<ApplicationStatus, number>;
}

export interface ApplicationStatusUpdate {
  status: ApplicationStatus;
  note?: string;
}

export interface CompanyApplicationFilters {
  status?: ApplicationStatus;
  jobId?: string;
  searchTerm?: string;
  sortBy?: 'createdAt' | 'applicantName' | 'status';
  sortOrder?: 'asc' | 'desc';
}
