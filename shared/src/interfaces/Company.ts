export interface Company {
  id: string;
  companyName: string;
  industry: string;
  location: string;
  websiteUrl?: string;
  linkedinUrl?: string;
  contactEmail: string;
  phoneNumber: string;
  description?: string;
  companySize?: string;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  logoUrl?: string;
}
