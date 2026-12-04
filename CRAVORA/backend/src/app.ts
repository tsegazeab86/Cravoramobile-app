import cors from 'cors';
import express, { type Application, type NextFunction, type Request, type Response, Router } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { Prisma } from '@prisma/client';
import { env } from './config/env.js';
import { requireDatabaseConfigured } from './middleware/dbGuard.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { cartRouter } from './modules/cart/cart.routes.js';
import { categoriesRouter } from './modules/categories/categories.routes.js';
import { deliveriesRouter, ridersRouter } from './modules/deliveries/deliveries.routes.js';
import { menuRouter } from './modules/menu/menu.routes.js';
import { notificationsRouter } from './modules/notifications/notifications.routes.js';
import { ordersRouter } from './modules/orders/orders.routes.js';
import { restaurantsRouter } from './modules/restaurants/restaurants.routes.js';
import { reviewsRouter } from './modules/reviews/reviews.routes.js';
import { usersRouter } from './modules/users/users.routes.js';
import { AppError } from './utils/errors.js';

function buildApiRouter(): Router {
  const api = Router();

  api.get('/health', (_req: Request, res: Response) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        databaseConfigured: env.HAS_CONFIGURED_DATABASE,
      },
    });
  });

  // Require external PostgreSQL DATABASE_URL for all data routes
  api.use(requireDatabaseConfigured);

  api.use('/auth', authRouter);
  api.use('/users', usersRouter);
  api.use('/restaurants', restaurantsRouter);
  api.use('/categories', categoriesRouter);
  api.use('/menu-items', menuRouter);
  api.use('/cart', cartRouter);
  api.use('/orders', ordersRouter);
  api.use('/deliveries', deliveriesRouter);
  api.use('/riders', ridersRouter);
  api.use('/reviews', reviewsRouter);
  api.use('/notifications', notificationsRouter);

  return api;
}

export function createApiSubApp(): Application {
  const apiApp = express();

  apiApp.set('trust proxy', 1);
  apiApp.use(helmet());

  const allowedOrigins = env.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  apiApp.use(
    cors((req, callback) => {
      const origin = req.header('Origin');
      const host = req.header('X-Forwarded-Host') || req.header('Host');
      const proto = req.header('X-Forwarded-Proto') || req.protocol;
      const isSameOrigin = Boolean(
        origin &&
          host &&
          (origin === `${proto}://${host}` || origin === `https://${host}` || origin === `http://${host}`)
      );

      if (!origin || isSameOrigin || allowedOrigins.includes(origin)) {
        callback(null, { origin: true, credentials: true });
        return;
      }
      callback(new AppError(403, 'Origin not allowed by CORS policy.'));
    })
  );

  apiApp.use(
    rateLimit({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      max: env.RATE_LIMIT_MAX_REQUESTS,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  apiApp.use(express.json({ limit: '1mb' }));
  apiApp.use(express.urlencoded({ extended: true, limit: '1mb' }));

  apiApp.use('/', buildApiRouter());

  // API 404 fallback
  apiApp.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: 'API route not found.',
    });
  });

  // Centralized error boundary
  apiApp.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({
        success: false,
        message: err.message,
        ...(err.errors ? { errors: err.errors } : {}),
      });
      return;
    }

    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2002') {
        res.status(409).json({
          success: false,
          message: 'A record with this unique value already exists.',
        });
        return;
      }
      if (err.code === 'P2025') {
        res.status(404).json({
          success: false,
          message: 'Requested record was not found.',
        });
        return;
      }
      if (err.code === 'P2023') {
        res.status(400).json({
          success: false,
          message: 'Invalid identifier format.',
        });
        return;
      }
      if (err.code === 'P1001' || err.code === 'P1003') {
        res.status(503).json({
          success: false,
          message: 'PostgreSQL database is currently unreachable. Verify DATABASE_URL and network access.',
        });
        return;
      }
    }

    if (err instanceof Prisma.PrismaClientInitializationError) {
      res.status(503).json({
        success: false,
        message: 'Unable to connect to PostgreSQL. Verify DATABASE_URL and migrations.',
      });
      return;
    }

    console.error('Unhandled API error:', err);
    res.status(500).json({
      success: false,
      message:
        env.NODE_ENV === 'production'
          ? 'Internal server error.'
          : err instanceof Error
            ? err.message
            : 'Internal server error.',
    });
  });

  return apiApp;
}

export function createApp(): Application {
  const app = express();
  app.set('trust proxy', 1);

  const apiApp = createApiSubApp();
  app.use('/api', apiApp);
  if (env.API_PREFIX && env.API_PREFIX !== '/api') {
    app.use(env.API_PREFIX, apiApp);
  }

  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: 'API route not found.',
    });
  });

  return app;
}
