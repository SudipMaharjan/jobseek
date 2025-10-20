import { z } from "zod";

export const refreshTokenRequestSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});

export const refreshTokenResponseSchema = z.object({
  accessToken: z.string().min(1, "Access token is required"),
});

export const createRefreshTokenInputSchema = z.object({
  token: z.string().min(1, "Token is required"),
  expiresAt: z.date(),
  revoked: z.boolean().default(false),
});

export type RefreshTokenRequest = z.infer<typeof refreshTokenRequestSchema>;
export type RefreshTokenResponse = z.infer<typeof refreshTokenResponseSchema>;
export type CreateRefreshTokenInput = z.infer<
  typeof createRefreshTokenInputSchema
>;
