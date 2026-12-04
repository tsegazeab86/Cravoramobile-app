import { Router } from 'express';
import type { DeliveryStatus, OrderStatus, Prisma } from '@prisma/client';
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
import { toNumber } from '../../utils/serializers.js';

const deliveriesRouter = Router();
const ridersRouter = Router();

const updateDeliveryStatusSchema = z.object({
  status: z.enum([
    'UNASSIGNED',
    'ASSIGNED',
    'ACCEPTED',
    'PICKED_UP',
    'IN_TRANSIT',
    'DELIVERED',
    'CANCELLED',
  ]),
});

const updateAvailabilitySchema = z.object({
  availabilityStatus: z.enum(['AVAILABLE', 'BUSY', 'OFFLINE']),
});

const ALLOWED_DELIVERY_TRANSITIONS: Record<DeliveryStatus, DeliveryStatus[]> = {
  UNASSIGNED: ['ASSIGNED', 'CANCELLED'],
  ASSIGNED: ['ACCEPTED', 'CANCELLED'],
  ACCEPTED: ['PICKED_UP', 'CANCELLED'],
  PICKED_UP: ['IN_TRANSIT', 'DELIVERED', 'CANCELLED'],
  IN_TRANSIT: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

const deliveryInclude = {
  rider: { select: { id: true, fullName: true, phone: true } },
  order: {
    include: {
      customer: { select: { id: true, fullName: true, phone: true, email: true } },
      restaurant: { select: { id: true, name: true, slug: true, phone: true } },
      items: true,
    },
  },
} satisfies Prisma.DeliveryInclude;

type DeliveryWithRelations = Prisma.DeliveryGetPayload<{ include: typeof deliveryInclude }>;

function serializeDelivery(delivery: DeliveryWithRelations) {
  return {
    id: delivery.id,
    orderId: delivery.orderId,
    riderId: delivery.riderId,
    status: delivery.status,
    assignedAt: delivery.assignedAt?.toISOString() ?? null,
    pickedUpAt: delivery.pickedUpAt?.toISOString() ?? null,
    deliveredAt: delivery.deliveredAt?.toISOString() ?? null,
    rider: delivery.rider,
    order: delivery.order
      ? {
          id: delivery.order.id,
          customerId: delivery.order.customerId,
          restaurantId: delivery.order.restaurantId,
          orderNumber: delivery.order.orderNumber,
          subtotal: toNumber(delivery.order.subtotal, 0),
          deliveryFee: toNumber(delivery.order.deliveryFee, 0),
          discount: toNumber(delivery.order.discount, 0),
          total: toNumber(delivery.order.total, 0),
          status: delivery.order.status,
          paymentStatus: delivery.order.paymentStatus,
          deliveryAddressSnapshot: delivery.order.deliveryAddressSnapshot,
          customerNote: delivery.order.customerNote,
          customer: delivery.order.customer,
          restaurant: delivery.order.restaurant,
          items: delivery.order.items.map((item) => ({
            id: item.id,
            orderId: item.orderId,
            menuItemId: item.menuItemId,
            itemNameSnapshot: item.itemNameSnapshot,
            unitPrice: toNumber(item.unitPrice, 0),
            quantity: item.quantity,
            lineTotal: toNumber(item.lineTotal, 0),
          })),
          createdAt: delivery.order.createdAt.toISOString(),
          updatedAt: delivery.order.updatedAt.toISOString(),
        }
      : undefined,
  };
}

deliveriesRouter.get(
  '/assigned',
  requireAuth,
  requireRoles('DELIVERY_RIDER'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { page, limit, skip } = parsePaginationParams(req.query as Record<string, unknown>);
    const status =
      typeof req.query.status === 'string' ? (req.query.status as DeliveryStatus) : undefined;

    const where: Prisma.DeliveryWhereInput = {
      riderId: req.user!.id,
      status: status ?? { in: ['ASSIGNED', 'ACCEPTED', 'PICKED_UP', 'IN_TRANSIT'] },
    };

    const [deliveries, totalItems] = await Promise.all([
      prisma.delivery.findMany({
        where,
        include: deliveryInclude,
        orderBy: { assignedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.delivery.count({ where }),
    ]);

    return sendSuccess(
      res,
      buildPaginatedResult(deliveries.map(serializeDelivery), totalItems, page, limit)
    );
  })
);

deliveriesRouter.get(
  '/history',
  requireAuth,
  requireRoles('DELIVERY_RIDER'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { page, limit, skip } = parsePaginationParams(req.query as Record<string, unknown>);

    const where: Prisma.DeliveryWhereInput = {
      riderId: req.user!.id,
      status: { in: ['DELIVERED', 'CANCELLED'] },
    };

    const [deliveries, totalItems] = await Promise.all([
      prisma.delivery.findMany({
        where,
        include: deliveryInclude,
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.delivery.count({ where }),
    ]);

    return sendSuccess(
      res,
      buildPaginatedResult(deliveries.map(serializeDelivery), totalItems, page, limit)
    );
  })
);

deliveriesRouter.get(
  '/:deliveryId',
  requireAuth,
  requireRoles('DELIVERY_RIDER', 'SUPER_ADMIN'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const deliveryId = String(req.params.deliveryId);
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: deliveryInclude,
    });

    if (!delivery) {
      throw new AppError(404, 'Delivery not found.');
    }

    if (req.user!.role !== 'SUPER_ADMIN' && delivery.riderId !== req.user!.id) {
      throw new AppError(403, 'You do not have access to this delivery.');
    }

    return sendSuccess(res, serializeDelivery(delivery));
  })
);

deliveriesRouter.patch(
  '/:deliveryId/status',
  requireAuth,
  requireRoles('DELIVERY_RIDER'),
  validateBody(updateDeliveryStatusSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const nextStatus = req.body.status as DeliveryStatus;

    const deliveryId = String(req.params.deliveryId);
    const existing = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: {
        order: { include: { payment: true } },
      },
    });

    if (!existing) {
      throw new AppError(404, 'Delivery not found.');
    }

    if (existing.riderId !== req.user!.id) {
      throw new AppError(403, 'This delivery is not assigned to you.');
    }

    if (!ALLOWED_DELIVERY_TRANSITIONS[existing.status].includes(nextStatus)) {
      throw new AppError(
        400,
        `Cannot transition delivery from ${existing.status} to ${nextStatus}.`
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const now = new Date();
      const delivery = await tx.delivery.update({
        where: { id: existing.id },
        data: {
          status: nextStatus,
          ...(nextStatus === 'PICKED_UP' && !existing.pickedUpAt ? { pickedUpAt: now } : {}),
          ...(nextStatus === 'DELIVERED' ? { deliveredAt: now } : {}),
        },
        include: deliveryInclude,
      });

      let linkedOrderStatus: OrderStatus | null = null;
      if (nextStatus === 'PICKED_UP' || nextStatus === 'IN_TRANSIT') {
        linkedOrderStatus = 'OUT_FOR_DELIVERY';
      } else if (nextStatus === 'DELIVERED') {
        linkedOrderStatus = 'DELIVERED';
      }

      if (linkedOrderStatus && existing.order.status !== linkedOrderStatus) {
        const isCodDelivered =
          linkedOrderStatus === 'DELIVERED' &&
          existing.order.payment?.method === 'CASH_ON_DELIVERY';

        await tx.order.update({
          where: { id: existing.orderId },
          data: {
            status: linkedOrderStatus,
            ...(isCodDelivered ? { paymentStatus: 'COMPLETED' } : {}),
            statusHistory: {
              create: {
                status: linkedOrderStatus,
                note: `Courier updated delivery status to ${nextStatus.replace(/_/g, ' ')}.`,
                changedById: req.user!.id,
              },
            },
          },
        });

        if (isCodDelivered) {
          await tx.payment.update({
            where: { orderId: existing.orderId },
            data: { status: 'COMPLETED', paidAt: now },
          });
        }

        await tx.notification.create({
          data: {
            userId: existing.order.customerId,
            title: `Order ${existing.order.orderNumber} ${linkedOrderStatus.replace(/_/g, ' ').toLowerCase()}`,
            message: `Your delivery courier marked this order as ${nextStatus.replace(/_/g, ' ').toLowerCase()}.`,
            type: 'DELIVERY_UPDATE',
          },
        });
      }

      return delivery;
    });

    return sendSuccess(res, serializeDelivery(updated));
  })
);

ridersRouter.get(
  '/me',
  requireAuth,
  requireRoles('DELIVERY_RIDER'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const profile = await prisma.riderProfile.findUnique({
      where: { userId: req.user!.id },
    });

    if (!profile) {
      throw new AppError(404, 'Rider profile not found.');
    }

    return sendSuccess(res, profile);
  })
);

ridersRouter.patch(
  '/me/availability',
  requireAuth,
  requireRoles('DELIVERY_RIDER'),
  validateBody(updateAvailabilitySchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const profile = await prisma.riderProfile.findUnique({
      where: { userId: req.user!.id },
    });

    if (!profile) {
      throw new AppError(404, 'Rider profile not found.');
    }

    const updated = await prisma.riderProfile.update({
      where: { id: profile.id },
      data: { availabilityStatus: req.body.availabilityStatus },
    });

    return sendSuccess(res, updated);
  })
);

export { deliveriesRouter, ridersRouter };
