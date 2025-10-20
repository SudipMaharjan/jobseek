export interface Application {
  id: string;
  userId: string;
  jobId: string;
  applicantName: string;
  applicantEmail: string;
  coverLetterUrl?: string;
  resumeUrl: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationWithJobDetails extends Application {
  jobTitle: string;
  companyName: string;
  jobType: string;
  jobLocation: string;
}

export interface ApplicationWithHistory extends ApplicationWithJobDetails {
  statusHistory: ApplicationStatusHistoryItem[];
}

export interface ApplicationStatusHistoryItem {
  status: ApplicationStatus;
  date: string;
  note?: string;
}

export type ApplicationStatus =
  | 'applied'
  | 'reviewing'
  | 'interviewed'
  | 'accepted'
  | 'rejected'
  | 'withdrawn'
  | 'hired';

export interface ApplicationFormData {
  applicantName: string;
  applicantEmail: string;
  coverLetter: string;
  resume: File | null;
  coverLetterFile: File | null;
}

export interface CreateApplicationRequest {
  userId: string;
  jobId: string;
  applicantName: string;
  applicantEmail: string;
  coverLetterUrl?: string;
  resumeUrl: string;
  status: ApplicationStatus;
}

export interface ApplicationStats {
  total: number;
  applied: number;
  reviewing: number;
  interviewed: number;
  accepted: number;
  rejected: number;
  withdrawn: number;
}
