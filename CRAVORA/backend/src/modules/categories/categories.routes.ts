import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma.js';
import {
  optionalAuth,
  requireAuth,
  requireRoles,
  type AuthenticatedRequest,
} from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/errors.js';

const router = Router();

const upsertFoodCategorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens.'),
  description: z.string().trim().max(1000).optional(),
  isActive: z.boolean().default(true),
});

const patchFoodCategorySchema = upsertFoodCategorySchema.partial();

router.get(
  '/food',
  optionalAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const includeInactive =
      req.user?.role === 'SUPER_ADMIN' || req.user?.role === 'RESTAURANT_OWNER';
    const categories = await prisma.foodCategory.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: { name: 'asc' },
    });
    return sendSuccess(res, categories);
  })
);

router.post(
  '/food',
  requireAuth,
  requireRoles('SUPER_ADMIN'),
  validateBody(upsertFoodCategorySchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.foodCategory.findUnique({
      where: { slug: req.body.slug as string },
    });
    if (existing) {
      throw new AppError(409, 'A food category with this slug already exists.');
    }

    const created = await prisma.foodCategory.create({
      data: {
        name: req.body.name as string,
        slug: req.body.slug as string,
        description: req.body.description ? (req.body.description as string) : null,
        isActive: req.body.isActive as boolean,
      },
    });
    return sendSuccess(res, created, 201);
  })
);

router.patch(
  '/food/:categoryId',
  requireAuth,
  requireRoles('SUPER_ADMIN'),
  validateBody(patchFoodCategorySchema),
  asyncHandler(async (req, res) => {
    const categoryId = String(req.params.categoryId);
    const existing = await prisma.foodCategory.findUnique({
      where: { id: categoryId },
    });
    if (!existing) {
      throw new AppError(404, 'Food category not found.');
    }

    const updated = await prisma.foodCategory.update({
      where: { id: existing.id },
      data: {
        ...(req.body.name !== undefined ? { name: req.body.name as string } : {}),
        ...(req.body.slug !== undefined ? { slug: req.body.slug as string } : {}),
        ...(req.body.description !== undefined
          ? { description: (req.body.description as string) || null }
          : {}),
        ...(req.body.isActive !== undefined ? { isActive: req.body.isActive as boolean } : {}),
      },
    });
    return sendSuccess(res, updated);
  })
);

export const categoriesRouter = router;
