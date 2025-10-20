import { z } from "zod";

export * from "./login";
export * from "./register";
export * from "./forgotPassword";
export * from "./resetPassword";
export * from "../refreshToken";
export * from "./common";

import { traditionalLoginSchema, oauthLoginSchema, loginSchema } from "./login";
import {
  traditionalRegisterSchema,
  oauthRegisterSchema,
  registerSchema,
} from "./register";
import { forgotPasswordSchema } from "./forgotPassword";
import { resetPasswordSchema } from "./resetPassword";
import {
  refreshTokenRequestSchema,
  refreshTokenResponseSchema,
} from "../refreshToken";

export type TraditionalLoginInput = z.infer<typeof traditionalLoginSchema>;
export type OAuthLoginInput = z.infer<typeof oauthLoginSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export type TraditionalRegisterInput = z.infer<
  typeof traditionalRegisterSchema
>;
export type OAuthRegisterInput = z.infer<typeof oauthRegisterSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type RefreshTokenRequest = z.infer<typeof refreshTokenRequestSchema>;
export type RefreshTokenResponse = z.infer<typeof refreshTokenResponseSchema>;
