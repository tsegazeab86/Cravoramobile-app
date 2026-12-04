import { Router } from 'express';
import type { Prisma } from '@prisma/client';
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
import { serializeMenuItem } from '../../utils/serializers.js';

const router = Router();

const createMenuItemSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().max(2000).optional(),
  categoryId: z.string().uuid('Valid category ID is required.'),
  price: z.number().positive('Price must be greater than zero.'),
  preparationTime: z.number().int().min(1).max(240),
  isAvailable: z.boolean().default(true),
  image: z.string().trim().url('Image must be a valid URL.').max(500).optional().or(z.literal('')),
});

const patchMenuItemSchema = createMenuItemSchema.partial();

router.get(
  '/popular',
  asyncHandler(async (req, res) => {
    const rawLimit = Number(req.query.limit);
    const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(24, Math.floor(rawLimit)) : 8;

    const items = await prisma.menuItem.findMany({
      where: {
        deletedAt: null,
        isAvailable: true,
        restaurant: {
          deletedAt: null,
          isApproved: true,
          isActive: true,
        },
      },
      include: {
        category: true,
        restaurant: { select: { id: true, name: true, slug: true } },
        _count: { select: { orderItems: true } },
      },
      orderBy: [{ orderItems: { _count: 'desc' } }, { createdAt: 'desc' }],
      take: limit,
    });

    return sendSuccess(res, items.map(serializeMenuItem));
  })
);

router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const restaurantId =
      typeof req.query.restaurantId === 'string' ? req.query.restaurantId.trim() : '';
    const categoryId = typeof req.query.categoryId === 'string' ? req.query.categoryId.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const isAvailableParam = req.query.isAvailable;

    let ownerRestaurantId: string | null = null;
    if (!restaurantId && req.user?.role === 'RESTAURANT_OWNER') {
      const owned = await prisma.restaurant.findFirst({
        where: { ownerId: req.user.id, deletedAt: null },
        select: { id: true },
      });
      ownerRestaurantId = owned?.id ?? null;
    }

    const effectiveRestaurantId = restaurantId || ownerRestaurantId || undefined;
    const isOwnerViewingOwnMenu =
      req.user?.role === 'RESTAURANT_OWNER' &&
      Boolean(effectiveRestaurantId) &&
      (await prisma.restaurant.count({
        where: { id: effectiveRestaurantId, ownerId: req.user.id, deletedAt: null },
      })) > 0;

    const where: Prisma.MenuItemWhereInput = {
      deletedAt: null,
      ...(effectiveRestaurantId ? { restaurantId: effectiveRestaurantId } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(isAvailableParam === 'true'
        ? { isAvailable: true }
        : isAvailableParam === 'false'
          ? { isAvailable: false }
          : {}),
      ...(isOwnerViewingOwnMenu || req.user?.role === 'SUPER_ADMIN'
        ? {}
        : {
            restaurant: {
              deletedAt: null,
              isApproved: true,
              isActive: true,
            },
          }),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const items = await prisma.menuItem.findMany({
      where,
      include: {
        category: true,
        restaurant: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return sendSuccess(res, items.map(serializeMenuItem));
  })
);

router.post(
  '/',
  requireAuth,
  requireRoles('RESTAURANT_OWNER'),
  validateBody(createMenuItemSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const restaurant = await prisma.restaurant.findFirst({
      where: { ownerId: req.user!.id, deletedAt: null },
    });
    if (!restaurant) {
      throw new AppError(404, 'Restaurant profile not found for this owner.');
    }

    const category = await prisma.foodCategory.findUnique({
      where: { id: req.body.categoryId as string },
    });
    if (!category) {
      throw new AppError(400, 'Selected food category does not exist.');
    }

    const created = await prisma.menuItem.create({
      data: {
        restaurantId: restaurant.id,
        categoryId: category.id,
        name: req.body.name as string,
        description: req.body.description ? (req.body.description as string) : null,
        price: req.body.price as number,
        preparationTime: req.body.preparationTime as number,
        isAvailable: req.body.isAvailable as boolean,
        image: req.body.image ? (req.body.image as string) : null,
      },
      include: {
        category: true,
        restaurant: { select: { id: true, name: true, slug: true } },
      },
    });

    return sendSuccess(res, serializeMenuItem(created), 201);
  })
);

router.patch(
  '/:menuItemId',
  requireAuth,
  requireRoles('RESTAURANT_OWNER'),
  validateBody(patchMenuItemSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const menuItemId = String(req.params.menuItemId);
    const existing = await prisma.menuItem.findUnique({
      where: { id: menuItemId },
      include: { restaurant: true },
    });

    if (!existing || existing.deletedAt || existing.restaurant.ownerId !== req.user!.id) {
      throw new AppError(404, 'Menu item not found.');
    }

    if (req.body.categoryId) {
      const category = await prisma.foodCategory.findUnique({
        where: { id: req.body.categoryId as string },
      });
      if (!category) {
        throw new AppError(400, 'Selected food category does not exist.');
      }
    }

    const updated = await prisma.menuItem.update({
      where: { id: existing.id },
      data: {
        ...(req.body.name !== undefined ? { name: req.body.name as string } : {}),
        ...(req.body.description !== undefined
          ? { description: (req.body.description as string) || null }
          : {}),
        ...(req.body.categoryId !== undefined ? { categoryId: req.body.categoryId as string } : {}),
        ...(req.body.price !== undefined ? { price: req.body.price as number } : {}),
        ...(req.body.preparationTime !== undefined
          ? { preparationTime: req.body.preparationTime as number }
          : {}),
        ...(req.body.isAvailable !== undefined
          ? { isAvailable: req.body.isAvailable as boolean }
          : {}),
        ...(req.body.image !== undefined ? { image: (req.body.image as string) || null } : {}),
      },
      include: {
        category: true,
        restaurant: { select: { id: true, name: true, slug: true } },
      },
    });

    return sendSuccess(res, serializeMenuItem(updated));
  })
);

router.delete(
  '/:menuItemId',
  requireAuth,
  requireRoles('RESTAURANT_OWNER'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const menuItemId = String(req.params.menuItemId);
    const existing = await prisma.menuItem.findUnique({
      where: { id: menuItemId },
      include: { restaurant: true },
    });

    if (!existing || existing.deletedAt || existing.restaurant.ownerId !== req.user!.id) {
      throw new AppError(404, 'Menu item not found.');
    }

    await prisma.menuItem.update({
      where: { id: existing.id },
      data: { deletedAt: new Date(), isAvailable: false },
    });

    return sendSuccess(res, { deleted: true });
  })
);

export const menuRouter = router;
