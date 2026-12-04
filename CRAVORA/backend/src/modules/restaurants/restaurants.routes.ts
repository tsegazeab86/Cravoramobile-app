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
import {
  AppError,
  asyncHandler,
  buildPaginatedResult,
  parsePaginationParams,
  sendSuccess,
} from '../../utils/errors.js';
import { serializeRestaurant } from '../../utils/serializers.js';

const router = Router();

const updateRestaurantProfileSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().max(2000).optional(),
  phone: z.string().trim().min(6).max(30),
  email: z.string().trim().email().optional().or(z.literal('')),
  openingTime: z.string().trim().min(4).max(10),
  closingTime: z.string().trim().min(4).max(10),
  isActive: z.boolean(),
});

const approvalSchema = z.object({
  isApproved: z.boolean(),
});

async function getRatingMapForRestaurants(restaurantIds: string[]) {
  if (restaurantIds.length === 0) {
    return new Map<string, { averageRating: number | null; reviewCount: number }>();
  }

  const aggregates = await prisma.review.groupBy({
    by: ['restaurantId'],
    where: { restaurantId: { in: restaurantIds } },
    _avg: { rating: true },
    _count: { rating: true },
  });

  const map = new Map<string, { averageRating: number | null; reviewCount: number }>();
  for (const row of aggregates) {
    map.set(row.restaurantId, {
      averageRating: row._avg.rating !== null ? Number(row._avg.rating.toFixed(1)) : null,
      reviewCount: row._count.rating,
    });
  }
  return map;
}

router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.restaurantCategory.findMany({
      orderBy: { name: 'asc' },
    });
    return sendSuccess(res, categories);
  })
);

router.get(
  '/me',
  requireAuth,
  requireRoles('RESTAURANT_OWNER'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const restaurant = await prisma.restaurant.findFirst({
      where: { ownerId: req.user!.id, deletedAt: null },
      include: { category: true, address: true },
    });

    if (!restaurant) {
      throw new AppError(404, 'No restaurant profile is linked to this owner account.');
    }

    const ratings = await getRatingMapForRestaurants([restaurant.id]);
    return sendSuccess(res, serializeRestaurant(restaurant, ratings.get(restaurant.id)));
  })
);

router.patch(
  '/me',
  requireAuth,
  requireRoles('RESTAURANT_OWNER'),
  validateBody(updateRestaurantProfileSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const restaurant = await prisma.restaurant.findFirst({
      where: { ownerId: req.user!.id, deletedAt: null },
    });

    if (!restaurant) {
      throw new AppError(404, 'No restaurant profile is linked to this owner account.');
    }

    const updated = await prisma.restaurant.update({
      where: { id: restaurant.id },
      data: {
        name: req.body.name as string,
        description: req.body.description ? (req.body.description as string) : null,
        phone: req.body.phone as string,
        email: req.body.email ? (req.body.email as string) : null,
        openingTime: req.body.openingTime as string,
        closingTime: req.body.closingTime as string,
        isActive: req.body.isActive as boolean,
      },
      include: { category: true, address: true },
    });

    const ratings = await getRatingMapForRestaurants([updated.id]);
    return sendSuccess(res, serializeRestaurant(updated, ratings.get(updated.id)));
  })
);

router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { page, limit, skip } = parsePaginationParams(req.query as Record<string, unknown>);
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'featured';
    const isAdmin = req.user?.role === 'SUPER_ADMIN';

    const where: Prisma.RestaurantWhereInput = {
      deletedAt: null,
      ...(isAdmin
        ? {
            ...(req.query.isApproved === 'true'
              ? { isApproved: true }
              : req.query.isApproved === 'false'
                ? { isApproved: false }
                : {}),
            ...(req.query.isActive === 'true'
              ? { isActive: true }
              : req.query.isActive === 'false'
                ? { isActive: false }
                : {}),
          }
        : { isApproved: true, isActive: true }),
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { address: { city: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.RestaurantOrderByWithRelationInput =
      sort === 'delivery_time'
        ? { estimatedDeliveryMinutes: 'asc' }
        : sort === 'delivery_fee'
          ? { deliveryFee: 'asc' }
          : { createdAt: 'desc' };

    const [restaurants, totalItems] = await Promise.all([
      prisma.restaurant.findMany({
        where,
        include: { category: true, address: true },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.restaurant.count({ where }),
    ]);

    const ratingMap = await getRatingMapForRestaurants(restaurants.map((r) => r.id));
    let serialized = restaurants.map((r) => serializeRestaurant(r, ratingMap.get(r.id)));

    if (sort === 'rating') {
      serialized = serialized.sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0));
    }

    return sendSuccess(res, buildPaginatedResult(serialized, totalItems, page, limit));
  })
);

router.get(
  '/:restaurantId/reviews',
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = parsePaginationParams(req.query as Record<string, unknown>);
    const restaurantId = String(req.params.restaurantId);

    const where = { restaurantId };
    const [reviews, totalItems] = await Promise.all([
      prisma.review.findMany({
        where,
        include: {
          customer: { select: { id: true, fullName: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.review.count({ where }),
    ]);

    return sendSuccess(
      res,
      buildPaginatedResult(
        reviews.map((r) => ({
          id: r.id,
          customerId: r.customerId,
          restaurantId: r.restaurantId,
          orderId: r.orderId,
          rating: r.rating,
          comment: r.comment,
          customer: r.customer,
          createdAt: r.createdAt.toISOString(),
          updatedAt: r.updatedAt.toISOString(),
        })),
        totalItems,
        page,
        limit
      )
    );
  })
);

router.get(
  '/:slug',
  optionalAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const slug = String(req.params.slug);
    const restaurant = await prisma.restaurant.findUnique({
      where: { slug },
      include: { category: true, address: true },
    });

    if (!restaurant || restaurant.deletedAt) {
      throw new AppError(404, 'Restaurant not found.');
    }

    const canViewUnapproved =
      req.user?.role === 'SUPER_ADMIN' || req.user?.id === restaurant.ownerId;
    if (!restaurant.isApproved && !canViewUnapproved) {
      throw new AppError(404, 'Restaurant not found.');
    }

    const ratings = await getRatingMapForRestaurants([restaurant.id]);
    return sendSuccess(res, serializeRestaurant(restaurant, ratings.get(restaurant.id)));
  })
);

router.patch(
  '/:restaurantId/approval',
  requireAuth,
  requireRoles('SUPER_ADMIN'),
  validateBody(approvalSchema),
  asyncHandler(async (req, res) => {
    const restaurantId = String(req.params.restaurantId);
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant || restaurant.deletedAt) {
      throw new AppError(404, 'Restaurant not found.');
    }

    const updated = await prisma.restaurant.update({
      where: { id: restaurant.id },
      data: { isApproved: req.body.isApproved as boolean },
      include: { category: true, address: true },
    });

    const ratings = await getRatingMapForRestaurants([updated.id]);
    return sendSuccess(res, serializeRestaurant(updated, ratings.get(updated.id)));
  })
);

export const restaurantsRouter = router;
