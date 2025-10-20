import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';

export class Jwt {
  constructor(
    private readonly accessTokenSecret: string,
    private readonly refreshTokenSecret: string,
    private readonly accessTokenOptions: SignOptions,
    private readonly refreshTokenOptions: SignOptions,
  ) {}
  generateAccessToken(payload: JwtUserData) {
    return jwt.sign(payload, this.accessTokenSecret, this.accessTokenOptions);
  }
  verifyAccessToken(token: string) {
    return jwt.verify(token, this.accessTokenSecret) as JwtToken;
  }
  generateRefreshToken(payload: JwtUserData) {
    return jwt.sign(payload, this.refreshTokenSecret, this.refreshTokenOptions);
  }
  verifyRefreshToken(token: string) {
    return jwt.verify(token, this.refreshTokenSecret) as JwtToken;
  }
}

type JwtUserData = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type JwtToken = JwtUserData & JwtPayload;