import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/errors.js';

const router = Router();

const createReviewSchema = z.object({
  orderId: z.string().uuid('Valid order ID is required.'),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional(),
});

router.get(
  '/my',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const reviews = await prisma.review.findMany({
      where: { customerId: req.user!.id },
      include: {
        restaurant: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return sendSuccess(
      res,
      reviews.map((review) => ({
        id: review.id,
        customerId: review.customerId,
        restaurantId: review.restaurantId,
        orderId: review.orderId,
        rating: review.rating,
        comment: review.comment,
        restaurant: review.restaurant,
        createdAt: review.createdAt.toISOString(),
        updatedAt: review.updatedAt.toISOString(),
      }))
    );
  })
);

router.post(
  '/',
  requireAuth,
  validateBody(createReviewSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const orderId = req.body.orderId as string;
    const rating = req.body.rating as number;
    const comment = req.body.comment as string | undefined;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        restaurant: { select: { id: true, ownerId: true, name: true, slug: true } },
        review: true,
      },
    });

    if (!order || order.customerId !== req.user!.id) {
      throw new AppError(404, 'Delivered order not found for your account.');
    }

    if (order.status !== 'DELIVERED') {
      throw new AppError(400, 'Reviews can only be submitted after an order is delivered.');
    }

    if (order.review) {
      throw new AppError(409, 'A review has already been submitted for this order.');
    }

    const created = await prisma.$transaction(async (tx) => {
      const review = await tx.review.create({
        data: {
          customerId: req.user!.id,
          restaurantId: order.restaurantId,
          orderId: order.id,
          rating,
          comment: comment || null,
        },
        include: {
          restaurant: { select: { id: true, name: true, slug: true } },
        },
      });

      await tx.notification.create({
        data: {
          userId: order.restaurant.ownerId,
          title: `New ${rating}-star review`,
          message: `Order ${order.orderNumber} received a ${rating}/5 rating.`,
          type: 'REVIEW_UPDATE',
        },
      });

      return review;
    });

    return sendSuccess(
      res,
      {
        id: created.id,
        customerId: created.customerId,
        restaurantId: created.restaurantId,
        orderId: created.orderId,
        rating: created.rating,
        comment: created.comment,
        restaurant: created.restaurant,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      },
      201
    );
  })
);

export const reviewsRouter = router;
