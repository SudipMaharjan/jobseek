export interface SavedJob {
  id: string;
  jobId: string;
  userId: string;
  createdAt: string;
  job: {
    id: string;
    title: string;
    companyName: string;
    workLocation: string;
    type: string;
    salary?: string;
    field: string;
    description: string;
    createdAt: string;
  };
}
