import { z } from "zod";
import { passwordSchema } from "./common";

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  password: passwordSchema,
});
