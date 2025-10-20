import { NextFunction, Request, RequestHandler, Response } from 'express';
import { DI } from '../dependency-injection';

export const prepareAuthentication = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const authHeader = req.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.substring(7); //remove the "Bearer " prefix
      const decodedToken = DI.utils.jwt.verifyAccessToken(token);
      const user = await DI.repositories.user.getUserById(decodedToken.id);
      if (!user) {
        throw new Error('User not found');
      }

      req.user = user;
      req.token = decodedToken;
    } catch (error) {
      console.error('Authentication error:', error);
      //don't throw here, just continue without setting req.user, let verifyAccess handle rejection
    }
  }

  next();
};

export const verifyAccess: RequestHandler = (req: Request, res, next) => {
  if (!req.user) {
    res.status(401).json({ errors: [`No or invalid authorization provided`] });
    return;
  }
  next();
};
