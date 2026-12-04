import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { AppError, formatZodError } from '../utils/errors.js';

export function validateBody<TSchema extends ZodTypeAny>(schema: TSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(new AppError(400, 'Validation failed.', formatZodError(result.error)));
      return;
    }
    req.body = result.data;
    next();
  };
}
