import type { Prisma } from '@prisma/client';

export function toNumber(
  value: Prisma.Decimal | number | string | null | undefined,
  fallback = 0
): number {
  if (value === null || value === undefined) return fallback;
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function serializeUser(user: {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
  isActive: boolean;
  emailVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    emailVerifiedAt: user.emailVerifiedAt ? user.emailVerifiedAt.toISOString() : null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export function serializeRestaurant(
  restaurant: {
    id: string;
    ownerId: string;
    categoryId: string;
    name: string;
    slug: string;
    description: string | null;
    logo: string | null;
    coverImage: string | null;
    phone: string;
    email: string | null;
    isActive: boolean;
    isApproved: boolean;
    openingTime: string;
    closingTime: string;
    deliveryFee: Prisma.Decimal | number;
    estimatedDeliveryMinutes: number;
    createdAt: Date;
    updatedAt: Date;
    category?: { id: string; name: string; slug: string; description: string | null } | null;
    address?: {
      id: string;
      restaurantId: string;
      country: string;
      city: string;
      region: string | null;
      street: string;
      latitude: Prisma.Decimal | null;
      longitude: Prisma.Decimal | null;
    } | null;
  },
  ratingStats?: { averageRating: number | null; reviewCount: number }
) {
  return {
    id: restaurant.id,
    ownerId: restaurant.ownerId,
    categoryId: restaurant.categoryId,
    ...(restaurant.category ? { category: restaurant.category } : {}),
    name: restaurant.name,
    slug: restaurant.slug,
    description: restaurant.description,
    logo: restaurant.logo,
    coverImage: restaurant.coverImage,
    phone: restaurant.phone,
    email: restaurant.email,
    isActive: restaurant.isActive,
    isApproved: restaurant.isApproved,
    openingTime: restaurant.openingTime,
    closingTime: restaurant.closingTime,
    deliveryFee: toNumber(restaurant.deliveryFee, 0),
    estimatedDeliveryMinutes: restaurant.estimatedDeliveryMinutes,
    ...(restaurant.address !== undefined
      ? {
          address: restaurant.address
            ? {
                id: restaurant.address.id,
                restaurantId: restaurant.address.restaurantId,
                country: restaurant.address.country,
                city: restaurant.address.city,
                region: restaurant.address.region,
                street: restaurant.address.street,
                latitude:
                  restaurant.address.latitude !== null
                    ? toNumber(restaurant.address.latitude)
                    : null,
                longitude:
                  restaurant.address.longitude !== null
                    ? toNumber(restaurant.address.longitude)
                    : null,
              }
            : null,
        }
      : {}),
    averageRating: ratingStats?.averageRating ?? null,
    reviewCount: ratingStats?.reviewCount ?? 0,
    createdAt: restaurant.createdAt.toISOString(),
    updatedAt: restaurant.updatedAt.toISOString(),
  };
}

export function serializeMenuItem(item: {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  description: string | null;
  price: Prisma.Decimal | number;
  image: string | null;
  isAvailable: boolean;
  preparationTime: number;
  createdAt: Date;
  updatedAt: Date;
  category?: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    image: string | null;
    isActive: boolean;
  } | null;
  restaurant?: { id: string; name: string; slug: string } | null;
}) {
  return {
    id: item.id,
    restaurantId: item.restaurantId,
    categoryId: item.categoryId,
    ...(item.category ? { category: item.category } : {}),
    ...(item.restaurant ? { restaurant: item.restaurant } : {}),
    name: item.name,
    description: item.description,
    price: toNumber(item.price, 0),
    image: item.image,
    isAvailable: item.isAvailable,
    preparationTime: item.preparationTime,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}
