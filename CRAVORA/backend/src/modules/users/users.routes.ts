import { Router } from 'express';
import type { Prisma, UserRole } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../../database/prisma.js';
import {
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
import { serializeUser } from '../../utils/serializers.js';

const router = Router();

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  phone: z.string().trim().min(6).max(30).nullable().optional(),
});

const createAddressSchema = z.object({
  label: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  region: z.string().trim().max(100).nullable().optional(),
  street: z.string().trim().min(4).max(255),
  instructions: z.string().trim().max(500).nullable().optional(),
  isDefault: z.boolean().optional(),
});

const updateStatusSchema = z.object({
  isActive: z.boolean(),
});

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    return sendSuccess(res, serializeUser(req.user!));
  })
);

router.patch(
  '/me',
  requireAuth,
  validateBody(updateProfileSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        fullName: req.body.fullName as string,
        phone: req.body.phone ? (req.body.phone as string) : null,
      },
    });
    return sendSuccess(res, serializeUser(updated));
  })
);

router.get(
  '/me/addresses',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const addresses = await prisma.customerAddress.findMany({
      where: { userId: req.user!.id },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
    return sendSuccess(res, addresses);
  })
);

router.post(
  '/me/addresses',
  requireAuth,
  validateBody(createAddressSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const isDefault = Boolean(req.body.isDefault);
    const created = await prisma.$transaction(async (tx) => {
      if (isDefault) {
        await tx.customerAddress.updateMany({
          where: { userId: req.user!.id, isDefault: true },
          data: { isDefault: false },
        });
      }
      return tx.customerAddress.create({
        data: {
          userId: req.user!.id,
          label: req.body.label as string,
          country: req.body.country as string,
          city: req.body.city as string,
          region: req.body.region ? (req.body.region as string) : null,
          street: req.body.street as string,
          instructions: req.body.instructions ? (req.body.instructions as string) : null,
          isDefault,
        },
      });
    });

    return sendSuccess(res, created, 201);
  })
);

router.delete(
  '/me/addresses/:addressId',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const addressId = String(req.params.addressId);
    const address = await prisma.customerAddress.findUnique({
      where: { id: addressId },
    });
    if (!address || address.userId !== req.user!.id) {
      throw new AppError(404, 'Saved address not found.');
    }

    await prisma.customerAddress.delete({ where: { id: address.id } });
    return sendSuccess(res, { deleted: true });
  })
);

router.get(
  '/',
  requireAuth,
  requireRoles('SUPER_ADMIN'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { page, limit, skip } = parsePaginationParams(req.query as Record<string, unknown>);
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const role = typeof req.query.role === 'string' ? (req.query.role as UserRole) : undefined;
    const isActiveParam = req.query.isActive;

    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      ...(role ? { role } : {}),
      ...(isActiveParam === 'true'
        ? { isActive: true }
        : isActiveParam === 'false'
          ? { isActive: false }
          : {}),
      ...(search
        ? {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [users, totalItems] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return sendSuccess(
      res,
      buildPaginatedResult(users.map(serializeUser), totalItems, page, limit)
    );
  })
);

router.patch(
  '/:userId/status',
  requireAuth,
  requireRoles('SUPER_ADMIN'),
  validateBody(updateStatusSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const userId = String(req.params.userId);
    if (userId === req.user!.id && req.body.isActive === false) {
      throw new AppError(400, 'You cannot suspend your own administrator account.');
    }

    const target = await prisma.user.findUnique({ where: { id: userId } });
    if (!target || target.deletedAt) {
      throw new AppError(404, 'User not found.');
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { isActive: req.body.isActive as boolean },
    });

    return sendSuccess(res, serializeUser(updated));
  })
);

export const usersRouter = router;
