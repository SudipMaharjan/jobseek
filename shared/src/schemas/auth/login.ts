import { z } from "zod";
import { emailSchema, passwordSchema, authProviderSchema } from "./common";

export const traditionalLoginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const oauthLoginSchema = z.object({
  provider: authProviderSchema,
});

export const loginSchema = z.union([traditionalLoginSchema, oauthLoginSchema]);
