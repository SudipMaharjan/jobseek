import { z } from "zod";
import { emailSchema, nameSchema } from "../auth";

//base application validation schemas
export const createApplicationSchema = z.object({
  jobId: z.string().min(1, "Job ID is required"),
  applicantName: nameSchema,
  applicantEmail: emailSchema,
  coverLetterUrl: z.string().optional(),
  resumeUrl: z.string().min(1, "Resume URL is required"),
  status: z.string().min(1, "Application status is required"),
});

export const updateApplicationSchema = createApplicationSchema.pick({
  jobId: true,
  applicantName: true,
  applicantEmail: true,
  coverLetterUrl: true,
  resumeUrl: true,
  status: true,
});

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export type UpdateApplicationInput = z.infer<typeof updateApplicationSchema>;
