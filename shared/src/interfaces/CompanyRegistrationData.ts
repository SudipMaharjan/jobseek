export interface CompanyRegistrationData {
  companyName: string;
  websiteUrl: string;
  linkedinUrl: string;
  contactEmail: string;
  phoneNumber: string;
  description: string;
  industry: string;
  companySize: string;
  location: string;
  logo: File | null;
  logoUrl?: string;
  isVerified: boolean;
}
