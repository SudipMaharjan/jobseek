import type { Database } from '..';
import { refreshToken } from '../schema/refreshToken.schema';
import type { CreateRefreshTokenInput } from '@shared/schemas/refreshToken/refreshToken';
import {eq} from 'drizzle-orm';

export class RefreshTokenRepository {
  constructor(private readonly database: Database) {}

  async saveRefreshToken(data: CreateRefreshTokenInput & { userId: string }) {
    const [createdRefreshToken] = await this.database
      .insert(refreshToken)
      .values(data)
      .returning();
    return createdRefreshToken;
  }

  async revokeRefreshToken(token: string) {
    const result = await this.database
      .update(refreshToken)
      .set({ revoked: true })
      .where(eq(refreshToken.token, token))
      .returning();
    return result[0];
  }
}
