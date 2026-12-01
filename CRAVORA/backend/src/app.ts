import cors from 'cors';
import express, { type Application, type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env.js';

/**
 * CRAVORA Express Application Foundation
 * Domain module routers, controllers, and API endpoints will be mounted in upcoming stages.
 */
export function createApp(): Application {
  const app = express();

  // Security headers
  app.use(helmet());

  // Cross-Origin Resource Sharing
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
    })
  );

  // Global rate limiting
  app.use(
    rateLimit({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      max: env.RATE_LIMIT_MAX_REQUESTS,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  // Request body parsing
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // 404 fallback
  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: 'Resource not found',
    });
  });

  // Centralized error handling boundary
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    const statusCode = 500;
    res.status(statusCode).json({
      success: false,
      message: env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    });
  });

  return app;
}
