import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';

export function requireDatabaseConfigured(
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!env.HAS_CONFIGURED_DATABASE) {
    res.status(503).json({
      success: false,
      message:
        'PostgreSQL database is not configured yet. Set DATABASE_URL in CRAVORA/backend/.env and apply Prisma migrations.',
    });
    return;
  }
  next();
}
