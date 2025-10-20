import { z } from "zod";

export const emailSchema = z
  .string()
  .min(1, "Email is required")
  .email("Invalid email format")
  .toLowerCase()
  .trim();

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long")
  .max(128, "Password must be less than 128 characters");

export const authProviderSchema = z.enum(["google", "linkedin"], {
  errorMap: () => ({ message: "Unsupported authentication provider" }),
});
