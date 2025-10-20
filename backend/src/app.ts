import express, { Application, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import path from 'path';

import { prepareAuthentication } from './middleware/auth.middleware';
import { Routes } from './routes/routes';
import { globalErrorHandler } from './utils/global-error';

export class App {
  private app: Application;

  constructor(private readonly routes: Routes) {
    this.app = express();
    this._registerMiddlewares();
    this._registerRoutes();
    this._registerErrorHandlers();
  }

  private _registerMiddlewares() {
    // Middlewares could also be injected via constructor which would be even better and easily testable
    this.app.use(helmet());
    this.app.use(express.json());
    this.app.use(prepareAuthentication);

    //this is needed to serve static fields on the frontend
    const uploadsPath = path.join(__dirname, '../uploads');
    this.app.use('/uploads', express.static(uploadsPath));

    //TODO: run this only on NODE_ENV=dev
    //request interceptor - log incoming requests
    this.app.use((req: Request, _res: Response, next: NextFunction) => {
      console.log('\nINCOMING REQUEST:');
      console.log(`${req.method} ${req.originalUrl}`);
      console.log(`Headers:`, JSON.stringify(req.headers, null, 2));

      if (req.body && Object.keys(req.body).length > 0) {
        console.log(`Body:`, JSON.stringify(req.body, null, 2));
      }

      if (req.query && Object.keys(req.query).length > 0) {
        console.log(`Query Params:`, JSON.stringify(req.query, null, 2));
      }

      if (req.params && Object.keys(req.params).length > 0) {
        console.log(`Path Params:`, JSON.stringify(req.params, null, 2));
      }

      console.log('─'.repeat(80));

      next();
    });

    //response interceptor - log outgoing responses
    this.app.use((req: Request, res: Response, next: NextFunction) => {
      const originalSend = res.send;
      const originalJson = res.json;

      res.send = function (data) {
        console.log('\nOUTGOING RESPONSE:');
        console.log(`${req.method} ${req.originalUrl}`);
        console.log(`Status: ${res.statusCode}`);
        console.log(`Headers:`, JSON.stringify(res.getHeaders(), null, 2));

        try {
          //try to parse and prettify the response data
          const parsedData = typeof data === 'string' ? JSON.parse(data) : data;
          console.log(`Response Body:`, JSON.stringify(parsedData, null, 2));
        } catch (e) {
          console.log(`Response Body:`, data);
        }

        console.log('═'.repeat(80));

        return originalSend.call(this, data);
      };

      res.json = function (data) {
        console.log('\nOUTGOING RESPONSE:');
        console.log(`${req.method} ${req.originalUrl}`);
        console.log(`Status: ${res.statusCode}`);
        console.log(`Headers:`, JSON.stringify(res.getHeaders(), null, 2));
        console.log(`Response Body:`, JSON.stringify(data, null, 2));
        console.log('═'.repeat(80));

        return originalJson.call(this, data);
      };

      next();
    });
  }

  private _registerRoutes() {
    this.app.use('/api', this.routes.getRouter());
  }

  private _registerErrorHandlers() {
    // The errorHandler could also be injected via constructor which would be even better and easily testable
    this.app.use(globalErrorHandler);
  }

  public listen(port: number, callback: () => void) {
    return this.app.listen(port, callback);
  }
}
