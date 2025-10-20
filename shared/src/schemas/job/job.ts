import { z } from "zod";

//base job validation schemas
export const createJobSchema = z.object({
  title: z.string().min(1, "Job title is required"),
  companyName: z.string().min(1,"Valid company ID is required"),
  description: z.string().min(1, "Job description is required"),
  workLocation: z.string().min(1, "Work location is required"),
  type: z.string().min(1, "Job type is required"),
  salary: z.string().optional(),
  field: z.string().min(1, "Field is required"),
  requirements: z.string().optional(),
  responsibilities: z.string().optional(),
});

export const updateJobSchema = createJobSchema.pick({
  title: true,
  companyName: true,
  description: true,
  workLocation: true,
  type: true,
  salary: true,
  field: true,
  requirements: true,
  responsibilities: true,
});

export type CreateJobInput = z.infer<typeof createJobSchema>;
export type UpdateJobInput = z.infer<typeof updateJobSchema>;
