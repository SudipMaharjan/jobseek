import { z } from "zod";

export const companyRegistrationSchema = z.object({
  companyName: z
    .string()
    .min(1, "Company name is required")
    .max(100, "Company name must be less than 100 characters"),
  websiteUrl: z.string().url("Please enter a valid website URL"),
  linkedinUrl: z
    .string()
    .url("Please enter a valid LinkedIn URL")
    .optional()
    .or(z.literal("")),
  contactEmail: z.string().min(1).email("Please enter a valid email address"),
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .max(20, "Phone number must be less than 20 characters"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description must be less than 1000 characters"),
  industry: z
    .string()
    .min(1, "Industry is required")
    .max(50, "Industry must be less than 50 characters"),
  companySize: z.string().optional(),
  location: z
    .string()
    .min(1, "Location is required")
    .max(100, "Location must be less than 100 characters"),
  isVerified: z.boolean(),
  logoUrl: z.string().optional(),
});

export const updateCompanySchema = companyRegistrationSchema.pick({
  companyName: true,
  isVerified: true,
  websiteUrl: true,
  linkedinUrl: true,
  contactEmail: true,
  phoneNumber: true,
  description: true,
  industry: true,
  companySize: true,
  location: true,
  logoUrl: true,
});

export type CompanyRegistrationInput = z.infer<
  typeof companyRegistrationSchema
>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
