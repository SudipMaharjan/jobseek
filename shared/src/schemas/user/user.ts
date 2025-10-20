import { z } from "zod";
import { emailSchema, passwordSchema, nameSchema } from "../auth";

//base user validation schemas (without drizzle-zod specifics)
export const createUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  role: z.string().min(1, "Role is required"),
});

//login schema for backend (we are keeping it here because the front end can use this as well)
export const userLoginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UserLoginInput = z.infer<typeof userLoginSchema>;
