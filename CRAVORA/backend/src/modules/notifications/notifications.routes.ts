import { Router } from 'express';
import { prisma } from '../../database/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../../middleware/auth.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/errors.js';

const router = Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return sendSuccess(
      res,
      notifications.map((n) => ({
        id: n.id,
        userId: n.userId,
        title: n.title,
        message: n.message,
        type: n.type,
        isRead: n.isRead,
        createdAt: n.createdAt.toISOString(),
      }))
    );
  })
);

router.patch(
  '/read-all',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const result = await prisma.notification.updateMany({
      where: { userId: req.user!.id, isRead: false },
      data: { isRead: true },
    });

    return sendSuccess(res, { updated: result.count });
  })
);

router.patch(
  '/:notificationId/read',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const notificationId = String(req.params.notificationId);
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification || notification.userId !== req.user!.id) {
      throw new AppError(404, 'Notification not found.');
    }

    const updated = await prisma.notification.update({
      where: { id: notification.id },
      data: { isRead: true },
    });

    return sendSuccess(res, {
      id: updated.id,
      userId: updated.userId,
      title: updated.title,
      message: updated.message,
      type: updated.type,
      isRead: updated.isRead,
      createdAt: updated.createdAt.toISOString(),
    });
  })
);

export const notificationsRouter = router;
