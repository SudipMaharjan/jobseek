import { z } from "zod";
import { emailSchema, passwordSchema, authProviderSchema } from "./common";

export const nameSchema = z
  .string()
  .min(1, "Name is required")
  .min(2, "Name must be at least 2 characters long")
  .max(50, "Name must be less than 50 characters")
  .trim()
  .refine((name) => name.length >= 2, {
    message: "Name must be at least 2 characters after trimming",
  });

export const traditionalRegisterSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const oauthRegisterSchema = z.object({
  provider: authProviderSchema,
});

export const registerSchema = z.union([
  traditionalRegisterSchema,
  oauthRegisterSchema,
]);
