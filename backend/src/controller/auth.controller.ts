import { Request, Response } from 'express';
import { UserRepository } from '../database/repository/user.repository';
import { Jwt } from '../utils/jwt';
import { PasswordHasher } from '../utils/password-hasher';
import { createUserSchema, userLoginSchema } from '@shared/schemas/user/user';
import { validateRequest } from '@shared/schemas';
import { RefreshTokenRepository } from '../database/repository/refreshToken.repository';

export class AuthController {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly jwt: Jwt,
  ) {}

  async registerUser(req: Request, res: Response): Promise<void> {
    try {
      const result = validateRequest(createUserSchema, req.body);
      if (!result.success) {
        console.error('Validation error:', result.error);
        res.status(400).json({ errors: result.error });
        return;
      }
      const existingUser = await this.userRepository.getUserByEmail(
        result.data.email,
      );
      if (existingUser) {
        res.status(400).send({ errors: ['User already exists'] });
        return;
      }

      const hashedPassword = await this.passwordHasher.hashPassword(
        result.data.password,
      );

      const userDataWithHashedPassword = {
        ...result.data,
        password: hashedPassword,
      };

      const createdUser = await this.userRepository.createUser(
        userDataWithHashedPassword,
      );

      res.status(201).send({ user: createdUser });
    } catch (error) {
      console.error('Error registering user:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async loginUser(req: Request, res: Response): Promise<void> {
    try {
      const result = validateRequest(userLoginSchema, req.body);
      if (!result.success) {
        console.error('Validation error:', result.error);
        res.status(400).json({ errors: result.error });
        return;
      }
      const user = await this.userRepository.getUserByEmail(result.data.email);
      if (!user) {
        res.status(401).json({ errors: ['Invalid credentials'] });
        return;
      }

      const matchingPassword =
        await this.passwordHasher.comparePasswordWithHash(
          result.data.password,
          user.password,
        );
      if (!matchingPassword) {
        res.status(401).send({ errors: ['Invalid credentials'] });
        return;
      }

      const acessToken = this.jwt.generateAccessToken({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      });

      const refreshToken = this.jwt.generateRefreshToken({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      });

      const refreshTokenData = {
        token: refreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        revoked: false,
      };

      await this.refreshTokenRepository.saveRefreshToken({
        ...refreshTokenData,
        userId: user.id,
      });

      res
        .status(200)
        .send({ accessToken: acessToken, refreshToken: refreshToken });
    } catch (error) {
      console.error('Error logging in user:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async getCurrentUser(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        console.error('User not logged in');
        res.status(401).json({ errors: ['User not logged in'] });
        return;
      }

      const user = await this.userRepository.getUserById(userId);
      if (!user) {
        console.error('User not found:', userId);
        res.status(404).json({ errors: ['User not found'] });
        return;
      }

      // Only expose selected fields
      const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
      res.status(200).json(safeUser);
    } catch (error) {
      console.error('Error getting current user:', error);
      res.status(500).json({ errors: [error] });
      return;
    }
  }

  async refreshAccessToken(req: Request, res: Response): Promise<void> {
    try {
      let payload;
      const { refreshToken } = req.body;
      if (!refreshToken || refreshToken.revoked === true) {
        res
          .status(400)
          .json({ error: 'No refresh token provided or token is revoked' });
        return;
      }

      // Verify the refresh token
      payload = this.jwt.verifyRefreshToken(refreshToken);
      console.log('Payload from refresh token:', payload);
      if (!payload) {
        res.status(401).json({ error: 'Invalid refresh token' });
        return;
      }

      // Issue a new access token
      const newAccessToken = this.jwt.generateAccessToken({
        id: payload.id,
        name: payload.name,
        email: payload.email,
        role: payload.role,
      });
      res.status(200).json({ accessToken: newAccessToken });
    } catch (error) {
      console.error('Error refreshing access token:', error);
      res.status(500).json({ errors: [error] });
    }
  }

  async oauthLogin(req: Request, res: Response): Promise<void> {
    const { provider } = req.body;

    if (provider === 'google') {
      return this.googleAuth(req, res);
    } else if (provider === 'linkedin') {
      return this.linkedinAuth(req, res);
    } else {
      res.status(400).json({ error: 'Unsupported OAuth provider' });
    }
  }

  async oauthRegister(req: Request, res: Response): Promise<void> {
    //registration and login flow are the same for oauth
    return this.oauthLogin(req, res);
  }

  async googleAuth(req: Request, res: Response): Promise<void> {
    const redirectUri = `${process.env.BACKEND_API_URL}/auth/google/callback`;
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code&scope=openid%20email%20profile`;
    res.redirect(authUrl);
  }

  async linkedinAuth(req: Request, res: Response): Promise<void> {
    const redirectUri = `${process.env.BACKEND_API_URL}/auth/linkedin/callback`;
    const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${process.env.LINKEDIN_CLIENT_ID}&redirect_uri=${redirectUri}&scope=r_liteprofile%20r_emailaddress`;
    res.redirect(authUrl);
  }

  async oauthCallbackHandler(
    req: Request,
    res: Response,
    getUserFromCode: (code: string) => Promise<any>,
  ): Promise<void> {
    console.log('=== OAuth Callback Handler Started ===');
    console.log('Query params:', req.query);
    console.log('Request URL:', req.url);

    try {
      const code = req.query.code as string;

      if (!code) {
        console.error('❌ No authorization code received');
        res.redirect(
          `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/callback?error=no_code_received`,
        );
        return;
      }

      const oauthUser = await getUserFromCode(code);
      const user = await this.userRepository.findOrCreateUser(oauthUser);

      if (!user) {
        console.error('❌ Failed to create or find user');
        res.redirect(
          `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/callback?error=user_creation_failed`,
        );
        return;
      }

      //generate both access and refresh tokens like traditional login
      const accessToken = this.jwt.generateAccessToken({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      });

      const refreshToken = this.jwt.generateRefreshToken({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      });

      console.log('Tokens generated successfully');

      //save refresh token to database
      try {
        console.log('Saving refresh token to database...');
        const refreshTokenData = {
          token: refreshToken,
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          revoked: false,
        };

        await this.refreshTokenRepository.saveRefreshToken({
          ...refreshTokenData,
          userId: user.id,
        });

        console.log('Refresh token saved to database');
      } catch (refreshTokenError) {
        console.error('Failed to save refresh token:', refreshTokenError);
        //continue anyway with just access token
      }

      //redirect to frontend with both tokens
      const redirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/callback?token=${accessToken}&refresh=${refreshToken}`;
      console.log(
        'Redirecting to frontend:',
        redirectUrl.substring(0, 100) + '...',
      );

      res.redirect(redirectUrl);
      console.log('OAuth callback completed successfully');
    } catch (error) {
      console.error('OAuth callback error:', error);

      //redirect to frontend with error - using consistent route
      res.redirect(
        `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/callback?error=oauth_failed`,
      );
    }
  }

  // Google callback uses the unified handler
  async googleCallback(req: Request, res: Response): Promise<void> {
    await this.oauthCallbackHandler(
      req,
      res,
      this.userRepository.getGoogleUser.bind(this.userRepository),
    );
  }

  // LinkedIn callback uses the unified handler
  async linkedinCallback(req: Request, res: Response): Promise<void> {
    await this.oauthCallbackHandler(
      req,
      res,
      this.userRepository.getLinkedinUser.bind(this.userRepository),
    );
  }
}
