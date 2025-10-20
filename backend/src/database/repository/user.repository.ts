import type { Database } from '..';
import { CreateUserInput } from '@shared/schemas/user/user';
import { user } from '../schema/user.schema';
import { eq } from 'drizzle-orm';
import { PasswordHasher } from '../../utils/password-hasher';
import axios from 'axios';

export class UserRepository {
  constructor(
    private readonly database: Database,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async getUserById(id: string) {
    return this.database.query.user.findFirst({
      where: (user, { eq }) => eq(user.id, id),
    });
  }

  async getUserByEmail(email: string) {
    return this.database.query.user.findFirst({
      where: (user, { eq }) => eq(user.email, email),
    });
  }

  async createUser(data: CreateUserInput) {
    return this.database.insert(user).values(data).returning({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    }); // Returning specific fields to avoid returning the password hash
  }

  async getAllUsers() {
    return this.database.query.user.findMany({
      columns: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async batchUpdateUserRoles(updates: Array<{ id: string; role: string }>) {
    const results = [];
    for (const update of updates) {
      const result = await this.database
        .update(user)
        .set({ role: update.role })
        .where(eq(user.id, update.id))
        .returning({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        });
      results.push(result[0]);
    }
    return results;
  }

  async updateUserRole(email: string, role: string) {
    return this.database
      .update(user)
      .set({ role })
      .where(eq(user.email, email))
      .returning({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
  }

  async getGoogleUser(code: string) {
    const redirectUri = `${process.env.BACKEND_API_URL}/auth/google/callback`;

    const tokenRes = await axios.post(
      'https://oauth2.googleapis.com/token',
      null,
      {
        params: {
          code,
          client_id: process.env.GOOGLE_CLIENT_ID,
          client_secret: process.env.GOOGLE_CLIENT_SECRET,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        },
      },
    );

    const googleAccessToken = tokenRes.data.access_token;

    const userRes = await axios.get(
      'https://www.googleapis.com/oauth2/v2/userinfo',
      {
        headers: {
          Authorization: `Bearer ${googleAccessToken}`,
        },
      },
    );

    return userRes.data;
  }

  async getLinkedinUser(code: string) {
    const redirectUri = `${process.env.BACKEND_API_URL}/auth/linkedin/callback`;

    const tokenRes = await axios.post(
      'https://www.linkedin.com/oauth/v2/accessToken',
      null,
      {
        params: {
          code,
          client_id: process.env.LINKEDIN_CLIENT_ID,
          client_secret: process.env.LINKEDIN_CLIENT_SECRET,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        },
      },
    );

    const linkedinAccessToken = tokenRes.data.access_token;

    const userRes = await axios.get('https://api.linkedin.com/v2/me', {
      headers: {
        Authorization: `Bearer ${linkedinAccessToken}`,
      },
    });
    return userRes.data;
  }

  async findOrCreateUser(userData: any) {
    const existingUser = await this.database.query.user.findFirst({
      where: (user, { eq }) => eq(user.email, userData.email),
    });

    if (existingUser) return existingUser;

    const hashedPassword = await this.passwordHasher.hashPassword('myPassword');

    const toCreate = {
      email: userData.email,
      name: userData.name,
      password: hashedPassword,
      role: 'user', // default role or adapt as needed
    };

    const createdUser = await this.createUser(toCreate);
    return createdUser[0]; // Return the first user in the array
  }
}
