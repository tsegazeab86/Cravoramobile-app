import crypto from 'node:crypto';
import { Router } from 'express';
import type { OrderStatus, Prisma } from '@prisma/client';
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

const router = Router();

const createOrderSchema = z.object({
  deliveryAddress: z.object({
    country: z.string().trim().min(2).max(100),
    city: z.string().trim().min(2).max(100),
    region: z.string().trim().max(100).optional(),
    street: z.string().trim().min(4).max(255),
    instructions: z.string().trim().max(500).optional(),
  }),
  paymentMethod: z.enum(['CASH_ON_DELIVERY', 'ONLINE']),
  customerNote: z.string().trim().max(1000).optional(),
  items: z
    .array(
      z.object({
        menuItemId: z.string().uuid(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1)
    .optional(),
});

const updateOrderStatusSchema = z.object({
  status: z.enum([
    'PENDING',
    'CONFIRMED',
    'PREPARING',
    'READY_FOR_PICKUP',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
  ]),
  note: z.string().trim().max(500).optional(),
});

const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY_FOR_PICKUP', 'CANCELLED'],
  READY_FOR_PICKUP: ['OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

const orderInclude = {
  customer: {
    select: { id: true, fullName: true, phone: true, email: true },
  },
  restaurant: {
    select: { id: true, name: true, slug: true, phone: true },
  },
  items: true,
  statusHistory: {
    orderBy: { createdAt: 'asc' as const },
  },
  delivery: {
    include: {
      rider: { select: { id: true, fullName: true, phone: true } },
    },
  },
  payment: true,
  review: true,
} satisfies Prisma.OrderInclude;

type OrderWithRelations = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

function serializeOrder(order: OrderWithRelations) {
  return {
    id: order.id,
    customerId: order.customerId,
    restaurantId: order.restaurantId,
    orderNumber: order.orderNumber,
    subtotal: toNumber(order.subtotal, 0),
    deliveryFee: toNumber(order.deliveryFee, 0),
    discount: toNumber(order.discount, 0),
    total: toNumber(order.total, 0),
    status: order.status,
    paymentStatus: order.paymentStatus,
    deliveryAddressSnapshot: order.deliveryAddressSnapshot,
    customerNote: order.customerNote,
    customer: order.customer,
    restaurant: order.restaurant,
    items: order.items.map((item) => ({
      id: item.id,
      orderId: item.orderId,
      menuItemId: item.menuItemId,
      itemNameSnapshot: item.itemNameSnapshot,
      unitPrice: toNumber(item.unitPrice, 0),
      quantity: item.quantity,
      lineTotal: toNumber(item.lineTotal, 0),
    })),
    statusHistory: order.statusHistory.map((entry) => ({
      id: entry.id,
      orderId: entry.orderId,
      status: entry.status,
      note: entry.note,
      changedById: entry.changedById,
      createdAt: entry.createdAt.toISOString(),
    })),
    delivery: order.delivery
      ? {
          id: order.delivery.id,
          orderId: order.delivery.orderId,
          riderId: order.delivery.riderId,
          status: order.delivery.status,
          assignedAt: order.delivery.assignedAt?.toISOString() ?? null,
          pickedUpAt: order.delivery.pickedUpAt?.toISOString() ?? null,
          deliveredAt: order.delivery.deliveredAt?.toISOString() ?? null,
          rider: order.delivery.rider,
        }
      : null,
    payment: order.payment
      ? {
          id: order.payment.id,
          orderId: order.payment.orderId,
          amount: toNumber(order.payment.amount, 0),
          method: order.payment.method,
          status: order.payment.status,
          transactionReference: order.payment.transactionReference,
          paidAt: order.payment.paidAt?.toISOString() ?? null,
        }
      : null,
    review: order.review
      ? {
          id: order.review.id,
          customerId: order.review.customerId,
          restaurantId: order.review.restaurantId,
          orderId: order.review.orderId,
          rating: order.review.rating,
          comment: order.review.comment,
          createdAt: order.review.createdAt.toISOString(),
          updatedAt: order.review.updatedAt.toISOString(),
        }
      : null,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SAV-${datePart}-${randomPart}`;
}

router.post(
  '/',
  requireAuth,
  validateBody(createOrderSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const requestedItems = req.body.items as
      | Array<{ menuItemId: string; quantity: number }>
      | undefined;

    const createdOrder = await prisma.$transaction(async (tx) => {
      let itemSpecs: Array<{ menuItemId: string; quantity: number }> = [];

      if (requestedItems && requestedItems.length > 0) {
        const merged = new Map<string, number>();
        for (const entry of requestedItems) {
          merged.set(entry.menuItemId, (merged.get(entry.menuItemId) ?? 0) + entry.quantity);
        }
        itemSpecs = Array.from(merged.entries()).map(([menuItemId, quantity]) => ({
          menuItemId,
          quantity,
        }));
      } else {
        const cart = await tx.cart.findUnique({
          where: { customerId: req.user!.id },
          include: { items: true },
        });
        if (!cart || cart.items.length === 0) {
          throw new AppError(400, 'Your cart is empty. Add items before placing an order.');
        }
        itemSpecs = cart.items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
        }));
      }

      const menuItems = await tx.menuItem.findMany({
        where: {
          id: { in: itemSpecs.map((spec) => spec.menuItemId) },
          deletedAt: null,
        },
        include: { restaurant: true },
      });

      if (menuItems.length !== itemSpecs.length) {
        throw new AppError(400, 'One or more menu items could not be found.');
      }

      const restaurantIds = new Set(menuItems.map((m) => m.restaurantId));
      if (restaurantIds.size !== 1) {
        throw new AppError(400, 'All items in a single order must belong to the same restaurant.');
      }

      const restaurant = menuItems[0].restaurant;
      if (restaurant.deletedAt || !restaurant.isApproved || !restaurant.isActive) {
        throw new AppError(400, 'This restaurant is not currently accepting orders.');
      }

      for (const menuItem of menuItems) {
        if (!menuItem.isAvailable) {
          throw new AppError(400, `"${menuItem.name}" is currently unavailable.`);
        }
      }

      const menuItemMap = new Map(menuItems.map((m) => [m.id, m]));
      let subtotal = 0;

      const orderItemsData = itemSpecs.map((spec) => {
        const menuItem = menuItemMap.get(spec.menuItemId)!;
        const unitPrice = toNumber(menuItem.price, 0);
        const lineTotal = Number((unitPrice * spec.quantity).toFixed(2));
        subtotal = Number((subtotal + lineTotal).toFixed(2));
        return {
          menuItemId: menuItem.id,
          itemNameSnapshot: menuItem.name,
          unitPrice,
          quantity: spec.quantity,
          lineTotal,
        };
      });

      const deliveryFee = toNumber(restaurant.deliveryFee, 0);
      const discount = 0;
      const total = Number((subtotal + deliveryFee - discount).toFixed(2));
      const orderNumber = generateOrderNumber();

      const order = await tx.order.create({
        data: {
          customerId: req.user!.id,
          restaurantId: restaurant.id,
          orderNumber,
          subtotal,
          deliveryFee,
          discount,
          total,
          status: 'PENDING',
          paymentStatus: 'PENDING',
          deliveryAddressSnapshot: req.body.deliveryAddress,
          customerNote: req.body.customerNote ? (req.body.customerNote as string) : null,
          items: {
            create: orderItemsData,
          },
          statusHistory: {
            create: {
              status: 'PENDING',
              note: 'Order placed by customer.',
              changedById: req.user!.id,
            },
          },
          payment: {
            create: {
              amount: total,
              method: req.body.paymentMethod,
              status: 'PENDING',
            },
          },
          delivery: {
            create: {
              status: 'UNASSIGNED',
            },
          },
        },
        include: orderInclude,
      });

      await tx.notification.create({
        data: {
          userId: restaurant.ownerId,
          title: `New order ${orderNumber}`,
          message: `A new ${req.body.paymentMethod === 'CASH_ON_DELIVERY' ? 'Cash on Delivery' : 'Online'} order totaling $${total.toFixed(2)} has been placed.`,
          type: 'ORDER_UPDATE',
        },
      });

      await tx.cart.deleteMany({ where: { customerId: req.user!.id } });

      return order;
    });

    return sendSuccess(res, serializeOrder(createdOrder), 201);
  })
);

router.get(
  '/my',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { page, limit, skip } = parsePaginationParams(req.query as Record<string, unknown>);
    const status = typeof req.query.status === 'string' ? (req.query.status as OrderStatus) : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const where: Prisma.OrderWhereInput = {
      customerId: req.user!.id,
      ...(status ? { status } : {}),
      ...(search ? { orderNumber: { contains: search, mode: 'insensitive' } } : {}),
    };

    const [orders, totalItems] = await Promise.all([
      prisma.order.findMany({
        where,
        include: orderInclude,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    return sendSuccess(
      res,
      buildPaginatedResult(orders.map(serializeOrder), totalItems, page, limit)
    );
  })
);

router.get(
  '/restaurant',
  requireAuth,
  requireRoles('RESTAURANT_OWNER'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const restaurant = await prisma.restaurant.findFirst({
      where: { ownerId: req.user!.id, deletedAt: null },
      select: { id: true },
    });

    if (!restaurant) {
      throw new AppError(404, 'Restaurant profile not found for this owner.');
    }

    const { page, limit, skip } = parsePaginationParams(req.query as Record<string, unknown>);
    const status = typeof req.query.status === 'string' ? (req.query.status as OrderStatus) : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const where: Prisma.OrderWhereInput = {
      restaurantId: restaurant.id,
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { orderNumber: { contains: search, mode: 'insensitive' } },
              { customer: { fullName: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [orders, totalItems] = await Promise.all([
      prisma.order.findMany({
        where,
        include: orderInclude,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    return sendSuccess(
      res,
      buildPaginatedResult(orders.map(serializeOrder), totalItems, page, limit)
    );
  })
);

router.get(
  '/',
  requireAuth,
  requireRoles('SUPER_ADMIN'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { page, limit, skip } = parsePaginationParams(req.query as Record<string, unknown>);
    const status = typeof req.query.status === 'string' ? (req.query.status as OrderStatus) : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const where: Prisma.OrderWhereInput = {
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { orderNumber: { contains: search, mode: 'insensitive' } },
              { restaurant: { name: { contains: search, mode: 'insensitive' } } },
              { customer: { fullName: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [orders, totalItems] = await Promise.all([
      prisma.order.findMany({
        where,
        include: orderInclude,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    return sendSuccess(
      res,
      buildPaginatedResult(orders.map(serializeOrder), totalItems, page, limit)
    );
  })
);

router.get(
  '/:orderId',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const orderId = String(req.params.orderId);
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        ...orderInclude,
        restaurant: {
          select: { id: true, ownerId: true, name: true, slug: true, phone: true },
        },
      },
    });

    if (!order) {
      throw new AppError(404, 'Order not found.');
    }

    const isCustomer = order.customerId === req.user!.id;
    const isOwner = order.restaurant.ownerId === req.user!.id;
    const isAssignedRider = order.delivery?.riderId === req.user!.id;
    const isAdmin = req.user!.role === 'SUPER_ADMIN';

    if (!isCustomer && !isOwner && !isAssignedRider && !isAdmin) {
      throw new AppError(403, 'You do not have access to this order.');
    }

    return sendSuccess(res, serializeOrder(order));
  })
);

router.patch(
  '/:orderId/status',
  requireAuth,
  validateBody(updateOrderStatusSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const nextStatus = req.body.status as OrderStatus;
    const note = req.body.note as string | undefined;

    const orderId = String(req.params.orderId);
    const existing = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        restaurant: { select: { id: true, ownerId: true, name: true } },
        payment: true,
        delivery: true,
      },
    });

    if (!existing) {
      throw new AppError(404, 'Order not found.');
    }

    const isAdmin = req.user!.role === 'SUPER_ADMIN';
    const isOwner = existing.restaurant.ownerId === req.user!.id;
    const isCustomerCancelling =
      existing.customerId === req.user!.id &&
      nextStatus === 'CANCELLED' &&
      existing.status === 'PENDING';

    if (!isAdmin && !isOwner && !isCustomerCancelling) {
      throw new AppError(403, 'You do not have permission to change this order status.');
    }

    if (!ALLOWED_ORDER_TRANSITIONS[existing.status].includes(nextStatus)) {
      throw new AppError(
        400,
        `Cannot transition order from ${existing.status} to ${nextStatus}.`
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const nextPaymentStatus =
        nextStatus === 'DELIVERED' && existing.payment?.method === 'CASH_ON_DELIVERY'
          ? 'COMPLETED'
          : existing.paymentStatus;

      const order = await tx.order.update({
        where: { id: existing.id },
        data: {
          status: nextStatus,
          paymentStatus: nextPaymentStatus,
          statusHistory: {
            create: {
              status: nextStatus,
              note: note || `Order status updated to ${nextStatus.replace(/_/g, ' ')}.`,
              changedById: req.user!.id,
            },
          },
        },
        include: orderInclude,
      });

      if (nextStatus === 'DELIVERED' && existing.payment?.method === 'CASH_ON_DELIVERY') {
        await tx.payment.update({
          where: { orderId: existing.id },
          data: { status: 'COMPLETED', paidAt: new Date() },
        });
      }

      if (nextStatus === 'CANCELLED' && existing.delivery) {
        await tx.delivery.update({
          where: { id: existing.delivery.id },
          data: { status: 'CANCELLED' },
        });
      }

      await tx.notification.create({
        data: {
          userId: existing.customerId,
          title: `Order ${existing.orderNumber} ${nextStatus.replace(/_/g, ' ').toLowerCase()}`,
          message: `Your order from ${existing.restaurant.name} is now ${nextStatus.replace(/_/g, ' ').toLowerCase()}.`,
          type: 'ORDER_UPDATE',
        },
      });

      return order;
    });

    return sendSuccess(res, serializeOrder(updated));
  })
);

export const ordersRouter = router;
