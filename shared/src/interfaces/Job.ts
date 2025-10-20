export interface Job {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  title: string;
  companyName: string;
  description: string;
  workLocation: string;
  type: string;
  salary?: string;
  field: string;
  requirements?: string;
  responsibilities?: string;
}
