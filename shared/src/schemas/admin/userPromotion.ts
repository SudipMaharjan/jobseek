import { z } from "zod";
import { emailSchema } from "../auth";

export const promoteUserSchema = z.object({
  email: emailSchema,
  role: z.string().min(1, "Role is required"),
});

export const batchPromoteUserSchema = z.object({
  updates: z
    .array(
      z.object({
        id: z.string().min(1, "User ID is required"),
        role: z.enum(["admin", "user", "recruiter"], {
          errorMap: () => ({
            message: "Role must be admin, user, or recruiter",
          }),
        }),
      })
    )
    .min(1, "At least one user update is required"),
});

export type PromoteUserInput = z.infer<typeof promoteUserSchema>;
export type BatchPromoteUserInput = z.infer<typeof batchPromoteUserSchema>;
