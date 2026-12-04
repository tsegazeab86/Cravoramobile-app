import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/errors.js';
import { toNumber } from '../../utils/serializers.js';

const router = Router();

const addCartItemSchema = z.object({
  menuItemId: z.string().uuid('Valid menu item ID is required.'),
  quantity: z.number().int().min(1).max(50),
  replaceExistingCart: z.boolean().optional(),
});

const updateCartItemSchema = z.object({
  quantity: z.number().int().min(0).max(50),
});

function emptyCartPayload() {
  return {
    id: null,
    restaurantId: null,
    restaurantName: null,
    restaurantSlug: null,
    deliveryFee: 0,
    items: [],
  };
}

async function loadSerializedCart(customerId: string) {
  const cart = await prisma.cart.findUnique({
    where: { customerId },
    include: {
      restaurant: {
        select: {
          id: true,
          name: true,
          slug: true,
          deliveryFee: true,
        },
      },
      items: {
        include: {
          menuItem: {
            select: {
              id: true,
              name: true,
              image: true,
              isAvailable: true,
              preparationTime: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!cart) {
    return emptyCartPayload();
  }

  return {
    id: cart.id,
    restaurantId: cart.restaurantId,
    restaurantName: cart.restaurant.name,
    restaurantSlug: cart.restaurant.slug,
    deliveryFee: toNumber(cart.restaurant.deliveryFee, 0),
    items: cart.items.map((item) => ({
      id: item.id,
      cartId: item.cartId,
      restaurantId: item.restaurantId,
      menuItemId: item.menuItemId,
      quantity: item.quantity,
      unitPrice: toNumber(item.unitPrice, 0),
      menuItem: item.menuItem,
    })),
  };
}

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const cart = await loadSerializedCart(req.user!.id);
    return sendSuccess(res, cart);
  })
);

router.post(
  '/items',
  requireAuth,
  validateBody(addCartItemSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const menuItemId = req.body.menuItemId as string;
    const quantity = req.body.quantity as number;
    const replaceExistingCart = Boolean(req.body.replaceExistingCart);

    const menuItem = await prisma.menuItem.findUnique({
      where: { id: menuItemId },
      include: { restaurant: true },
    });

    if (
      !menuItem ||
      menuItem.deletedAt ||
      !menuItem.isAvailable ||
      menuItem.restaurant.deletedAt ||
      !menuItem.restaurant.isApproved ||
      !menuItem.restaurant.isActive
    ) {
      throw new AppError(404, 'This menu item is not currently available.');
    }

    await prisma.$transaction(async (tx) => {
      let cart = await tx.cart.findUnique({
        where: { customerId: req.user!.id },
      });

      if (cart && cart.restaurantId !== menuItem.restaurantId) {
        if (!replaceExistingCart) {
          throw new AppError(
            409,
            'Your cart already contains items from another restaurant. Confirm replacing your cart to switch kitchens.'
          );
        }
        await tx.cart.delete({ where: { id: cart.id } });
        cart = null;
      }

      if (!cart) {
        cart = await tx.cart.create({
          data: {
            customerId: req.user!.id,
            restaurantId: menuItem.restaurantId,
          },
        });
      }

      const existingItem = await tx.cartItem.findUnique({
        where: {
          cartId_menuItemId: {
            cartId: cart.id,
            menuItemId: menuItem.id,
          },
        },
      });

      if (existingItem) {
        await tx.cartItem.update({
          where: { id: existingItem.id },
          data: {
            quantity: existingItem.quantity + quantity,
            unitPrice: menuItem.price,
          },
        });
      } else {
        await tx.cartItem.create({
          data: {
            cartId: cart.id,
            restaurantId: menuItem.restaurantId,
            menuItemId: menuItem.id,
            quantity,
            unitPrice: menuItem.price,
          },
        });
      }
    });

    const updated = await loadSerializedCart(req.user!.id);
    return sendSuccess(res, updated, 201);
  })
);

router.patch(
  '/items/:cartItemId',
  requireAuth,
  validateBody(updateCartItemSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const quantity = req.body.quantity as number;
    const cartItemId = String(req.params.cartItemId);
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: { cart: true },
    });

    if (!cartItem || cartItem.cart.customerId !== req.user!.id) {
      throw new AppError(404, 'Cart item not found.');
    }

    await prisma.$transaction(async (tx) => {
      if (quantity <= 0) {
        await tx.cartItem.delete({ where: { id: cartItem.id } });
        const remaining = await tx.cartItem.count({ where: { cartId: cartItem.cartId } });
        if (remaining === 0) {
          await tx.cart.delete({ where: { id: cartItem.cartId } });
        }
      } else {
        await tx.cartItem.update({
          where: { id: cartItem.id },
          data: { quantity },
        });
      }
    });

    const updated = await loadSerializedCart(req.user!.id);
    return sendSuccess(res, updated);
  })
);

router.delete(
  '/items/:cartItemId',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const cartItemId = String(req.params.cartItemId);
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: { cart: true },
    });

    if (!cartItem || cartItem.cart.customerId !== req.user!.id) {
      throw new AppError(404, 'Cart item not found.');
    }

    await prisma.$transaction(async (tx) => {
      await tx.cartItem.delete({ where: { id: cartItem.id } });
      const remaining = await tx.cartItem.count({ where: { cartId: cartItem.cartId } });
      if (remaining === 0) {
        await tx.cart.delete({ where: { id: cartItem.cartId } });
      }
    });

    const updated = await loadSerializedCart(req.user!.id);
    return sendSuccess(res, updated);
  })
);

router.delete(
  '/',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    await prisma.cart.deleteMany({
      where: { customerId: req.user!.id },
    });
    return sendSuccess(res, emptyCartPayload());
  })
);

export const cartRouter = router;
