export interface PendingCompany {
  id: string;
  companyName: string;
  contactEmail: string;
  phoneNumber: string;
  industry: string;
  location: string;
  description: string;
  websiteUrl?: string;
  linkedInUrl?: string;
  isVerified: boolean;
  createdAt: string;
}
