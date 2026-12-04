import crypto from 'node:crypto';
import { Router, type Request } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { prisma } from '../../database/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import {
  generateRandomToken,
  hashPassword,
  parseDurationMs,
  sha256,
  signAccessToken,
  signRefreshToken,
  verifyPassword,
  verifyRefreshToken,
} from '../../utils/crypto.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/errors.js';
import { serializeUser } from '../../utils/serializers.js';

const router = Router();

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(150),
  email: z.string().trim().email('Enter a valid email address.').max(255),
  phone: z.string().trim().min(7).max(30).optional().or(z.literal('')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128)
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter.')
    .regex(/[0-9]/, 'Password must include at least one number.'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required.'),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
});

const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, 'Reset token is required.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128)
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter.')
    .regex(/[0-9]/, 'Password must include at least one number.'),
});

function getClientMeta(req: Request) {
  const userAgent = req.get('user-agent')?.slice(0, 500) ?? null;
  const ipAddress = (req.ip || req.socket.remoteAddress || '').slice(0, 45) || null;
  return { userAgent, ipAddress };
}

async function issueSessionTokens(
  user: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    role: 'SUPER_ADMIN' | 'RESTAURANT_OWNER' | 'DELIVERY_RIDER' | 'CUSTOMER';
    isActive: boolean;
    emailVerifiedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  },
  req: Request
) {
  const tokenId = crypto.randomUUID();
  const refreshToken = signRefreshToken(user.id, tokenId);
  const accessToken = signAccessToken(user);
  const expiresAt = new Date(
    Date.now() + parseDurationMs(env.JWT_REFRESH_EXPIRES_IN, 7 * 86_400_000)
  );
  const { userAgent, ipAddress } = getClientMeta(req);

  await prisma.refreshToken.create({
    data: {
      id: tokenId,
      userId: user.id,
      tokenHash: sha256(refreshToken),
      userAgent,
      ipAddress,
      expiresAt,
    },
  });

  return {
    user: serializeUser(user),
    accessToken,
    refreshToken,
  };
}

router.post(
  '/register',
  authRateLimiter,
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const email = (req.body.email as string).toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError(409, 'An account with this email address already exists.');
    }

    const passwordHash = await hashPassword(req.body.password as string);

    const createdUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          fullName: req.body.fullName as string,
          email,
          phone: req.body.phone ? (req.body.phone as string) : null,
          passwordHash,
          role: 'CUSTOMER',
          isActive: true,
        },
      });

      await tx.customerProfile.create({
        data: { userId: user.id },
      });

      return user;
    });

    const session = await issueSessionTokens(createdUser, req);
    return sendSuccess(res, session, 201, 'Account created successfully.');
  })
);

router.post(
  '/login',
  authRateLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const email = (req.body.email as string).toLowerCase();
    const password = req.body.password as string;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.deletedAt) {
      throw new AppError(401, 'Invalid email or password.');
    }

    const isMatch = await verifyPassword(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError(401, 'Invalid email or password.');
    }

    if (!user.isActive) {
      throw new AppError(403, 'This account has been suspended. Please contact support.');
    }

    const session = await issueSessionTokens(user, req);
    return sendSuccess(res, session);
  })
);

router.post(
  '/refresh',
  authRateLimiter,
  validateBody(refreshSchema),
  asyncHandler(async (req, res) => {
    const rawToken = req.body.refreshToken as string;
    let decoded;
    try {
      decoded = verifyRefreshToken(rawToken);
    } catch {
      throw new AppError(401, 'Invalid or expired refresh token.');
    }

    const incomingHash = sha256(rawToken);
    const existingToken = await prisma.refreshToken.findUnique({
      where: { tokenHash: incomingHash },
      include: { user: true },
    });

    if (
      !existingToken ||
      existingToken.userId !== decoded.sub ||
      existingToken.expiresAt.getTime() <= Date.now()
    ) {
      throw new AppError(401, 'Invalid or expired refresh token.');
    }

    if (existingToken.revokedAt) {
      // Token reuse detected: revoke all active refresh tokens for this user
      await prisma.refreshToken.updateMany({
        where: { userId: existingToken.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new AppError(401, 'Refresh token has already been used or revoked.');
    }

    if (!existingToken.user.isActive || existingToken.user.deletedAt) {
      throw new AppError(403, 'User account is inactive.');
    }

    const newTokenId = crypto.randomUUID();
    const nextRefreshToken = signRefreshToken(existingToken.userId, newTokenId);
    const accessToken = signAccessToken(existingToken.user);
    const expiresAt = new Date(
      Date.now() + parseDurationMs(env.JWT_REFRESH_EXPIRES_IN, 7 * 86_400_000)
    );
    const { userAgent, ipAddress } = getClientMeta(req);

    await prisma.$transaction(async (tx) => {
      await tx.refreshToken.create({
        data: {
          id: newTokenId,
          userId: existingToken.userId,
          tokenHash: sha256(nextRefreshToken),
          userAgent,
          ipAddress,
          expiresAt,
        },
      });

      await tx.refreshToken.update({
        where: { id: existingToken.id },
        data: {
          revokedAt: new Date(),
          replacedByTokenId: newTokenId,
        },
      });
    });

    return sendSuccess(res, {
      user: serializeUser(existingToken.user),
      accessToken,
      refreshToken: nextRefreshToken,
    });
  })
);

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    const rawRefreshToken =
      typeof req.body?.refreshToken === 'string' ? req.body.refreshToken.trim() : '';

    if (rawRefreshToken) {
      await prisma.refreshToken.updateMany({
        where: { tokenHash: sha256(rawRefreshToken), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    return sendSuccess(res, { loggedOut: true });
  })
);

router.post(
  '/forgot-password',
  authRateLimiter,
  validateBody(forgotPasswordSchema),
  asyncHandler(async (req, res) => {
    const email = (req.body.email as string).toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    if (user && !user.deletedAt && user.isActive) {
      const rawResetToken = generateRandomToken(32);
      const tokenHash = sha256(rawResetToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

      await prisma.$transaction(async (tx) => {
        await tx.passwordResetToken.updateMany({
          where: { userId: user.id, usedAt: null, revokedAt: null },
          data: { revokedAt: new Date() },
        });
        await tx.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash,
            expiresAt,
          },
        });
      });

      if (env.NODE_ENV === 'development') {
        console.info(`SAVORA password reset requested for user ${user.id}`);
      }
    }

    return sendSuccess(res, { sent: true });
  })
);

router.post(
  '/reset-password',
  authRateLimiter,
  validateBody(resetPasswordSchema),
  asyncHandler(async (req, res) => {
    const tokenHash = sha256(req.body.token as string);
    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !resetRecord ||
      resetRecord.usedAt ||
      resetRecord.revokedAt ||
      resetRecord.expiresAt.getTime() <= Date.now() ||
      resetRecord.user.deletedAt ||
      !resetRecord.user.isActive
    ) {
      throw new AppError(400, 'Reset token is invalid or has expired.');
    }

    const passwordHash = await hashPassword(req.body.password as string);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash },
      });

      await tx.passwordResetToken.update({
        where: { id: resetRecord.id },
        data: { usedAt: new Date() },
      });

      await tx.refreshToken.updateMany({
        where: { userId: resetRecord.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    });

    return sendSuccess(res, { reset: true });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    return sendSuccess(res, serializeUser(req.user!));
  })
);

export const authRouter = router;
