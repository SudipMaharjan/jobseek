import { z } from "zod";

export const applicationStatusEnum = z.enum(
  ["applied", "reviewing", "interviewed", "hired", "rejected"],
  {
    errorMap: () => ({ message: "Invalid application status" }),
  }
);

export const updateApplicationStatusSchema = z.object({
  status: applicationStatusEnum,
  note: z.string().max(500, "Note must be less than 500 characters").optional(),
});

export const applicationFiltersSchema = z.object({
  status: applicationStatusEnum.optional(),
  jobId: z.string().uuid("Invalid job ID format").optional(),
  searchTerm: z
    .string()
    .min(1, "Search term must not be empty")
    .max(100, "Search term must be less than 100 characters")
    .optional(),
  sortBy: z.enum(["createdAt", "applicantName", "status"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type ApplicationStatus = z.infer<typeof applicationStatusEnum>;
export type UpdateApplicationStatusInput = z.infer<
  typeof updateApplicationStatusSchema
>;
export type ApplicationFilters = z.infer<typeof applicationFiltersSchema>;
