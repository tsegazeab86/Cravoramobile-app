import { BRAND_IMAGES } from '@/assets/images';
import type { FoodCategory, MenuItem, Restaurant, RestaurantCategory } from '@/types';

export interface CuratedCategory extends FoodCategory {
  itemCount: number;
}

export interface CuratedRestaurant extends Restaurant {
  deliveryWindow: string;
}

export type FoodDealFilter = 'chef_picks' | 'wats_injera' | 'tibs_kitfo' | 'under_500';

export interface CuratedMenuItem extends MenuItem {
  filterTags: FoodDealFilter[];
  deliveryFee: number;
}

const NOW_ISO = '2026-01-15T09:00:00.000Z';

export const ETHIOPIAN_RESTAURANT_CATEGORIES: RestaurantCategory[] = [
  {
    id: 'rcat-wats',
    name: 'Traditional Wats',
    slug: 'traditional-wats',
    description: 'Slow-simmered berbere stews, doro wat, and fresh teff injera platters.',
  },
  {
    id: 'rcat-tibs',
    name: 'Tibs & Grill',
    slug: 'tibs-grill',
    description: 'Sizzling clay-pot beef tibs sautéed with rosemary, onion, and awaze.',
  },
  {
    id: 'rcat-kitfo',
    name: 'Kitfo & Kurt',
    slug: 'kitfo-kurt',
    description: 'Spiced minced beef seasoned with niter kibbeh, mitmita, and ayib.',
  },
];

export const ETHIOPIAN_CATEGORIES: CuratedCategory[] = [
  {
    id: 'cat-wats',
    name: 'Traditional Wats',
    slug: 'traditional-wats',
    description: 'Slow-simmered Doro Wat, Key Wat & mesob stews',
    image: BRAND_IMAGES.heroMesobFeast,
    isActive: true,
    itemCount: 14,
  },
  {
    id: 'cat-tibs',
    name: 'Tibs & Grill',
    slug: 'tibs-grill',
    description: 'Sizzling clay-pot beef & lamb tibs',
    image: BRAND_IMAGES.dishSheklaTibs,
    isActive: true,
    itemCount: 11,
  },
  {
    id: 'cat-kitfo',
    name: 'Kitfo & Kurt',
    slug: 'kitfo-kurt',
    description: 'Gurage kitfo platters with gomen & ayib',
    image: BRAND_IMAGES.dishGurageKitfo,
    isActive: true,
    itemCount: 8,
  },
  {
    id: 'cat-fasting',
    name: 'Fasting & Injera',
    slug: 'fasting-injera',
    description: 'Colorful beyaynetu, shiro & lentil combinations',
    image: BRAND_IMAGES.dishBeyaynetuFasting,
    isActive: true,
    itemCount: 16,
  },
  {
    id: 'cat-breakfast',
    name: 'Breakfast & Snacks',
    slug: 'breakfast-snacks',
    description: 'Spiced chechebsa, firfir & honeyed flatbreads',
    image: BRAND_IMAGES.categoryBreakfastChechebsa,
    isActive: true,
    itemCount: 9,
  },
  {
    id: 'cat-buna',
    name: 'Buna & Drinks',
    slug: 'buna-drinks',
    description: 'Freshly roasted jebena buna & spiced teas',
    image: BRAND_IMAGES.categoryEthiopianBuna,
    isActive: true,
    itemCount: 7,
  },
];

export const ETHIOPIAN_RESTAURANTS: CuratedRestaurant[] = [
  {
    id: 'rest-agew-mesob',
    ownerId: 'owner-agew',
    categoryId: 'rcat-wats',
    category: ETHIOPIAN_RESTAURANT_CATEGORIES[0],
    name: 'Agew Mesob House',
    slug: 'agew-mesob-house',
    description:
      'Authentic slow-simmered Doro Wat, Mesob grand injera feasts, and traditional Agew hospitality crafted fresh every morning.',
    logo: BRAND_IMAGES.heroMesobFeast,
    coverImage: BRAND_IMAGES.heroMesobFeast,
    phone: '+251 58 227 1140',
    email: 'kitchen@agewmesob.et',
    isActive: true,
    isApproved: true,
    openingTime: '08:00',
    closingTime: '22:00',
    address: {
      id: 'addr-agew',
      restaurantId: 'rest-agew-mesob',
      country: 'Ethiopia',
      city: 'Injibara Center',
      region: 'Amhara',
      street: 'Kosober Main Avenue, Block 4',
      latitude: 10.95,
      longitude: 36.93,
    },
    averageRating: 4.9,
    reviewCount: 412,
    estimatedDeliveryMinutes: 25,
    deliveryWindow: '20–30 min',
    deliveryFee: 75,
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'rest-shekla-grill',
    ownerId: 'owner-shekla',
    categoryId: 'rcat-tibs',
    category: ETHIOPIAN_RESTAURANT_CATEGORIES[1],
    name: 'Shekla Clay Grill',
    slug: 'shekla-clay-grill',
    description:
      'Charcoal-fired clay pot shekla tibs, rosemary beef strips, and warm breakfast chechebsa served sizzling.',
    logo: BRAND_IMAGES.dishSheklaTibs,
    coverImage: BRAND_IMAGES.dishSheklaTibs,
    phone: '+251 11 667 2890',
    email: 'orders@sheklagrill.et',
    isActive: true,
    isApproved: true,
    openingTime: '09:00',
    closingTime: '23:00',
    address: {
      id: 'addr-shekla',
      restaurantId: 'rest-shekla-grill',
      country: 'Ethiopia',
      city: 'Bole Medhanialem',
      region: 'Addis Ababa',
      street: 'Cameroon Street, Bole Subcity',
      latitude: 8.997,
      longitude: 38.789,
    },
    averageRating: 4.8,
    reviewCount: 328,
    estimatedDeliveryMinutes: 20,
    deliveryWindow: '15–25 min',
    deliveryFee: 65,
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'rest-gurage-kitfo',
    ownerId: 'owner-gurage',
    categoryId: 'rcat-kitfo',
    category: ETHIOPIAN_RESTAURANT_CATEGORIES[2],
    name: 'Gurage Kitfo & Gomen',
    slug: 'gurage-kitfo-gomen',
    description:
      'Hand-minced prime kitfo folded in spiced niter kibbeh, fresh homemade ayib, kocho, and braised collard greens.',
    logo: BRAND_IMAGES.dishGurageKitfo,
    coverImage: BRAND_IMAGES.dishGurageKitfo,
    phone: '+251 11 552 4410',
    email: 'hello@guragekitfo.et',
    isActive: true,
    isApproved: true,
    openingTime: '10:00',
    closingTime: '22:30',
    address: {
      id: 'addr-gurage',
      restaurantId: 'rest-gurage-kitfo',
      country: 'Ethiopia',
      city: 'Kazanchis District',
      region: 'Addis Ababa',
      street: 'Tito Street, Kazanchis',
      latitude: 9.016,
      longitude: 38.765,
    },
    averageRating: 4.9,
    reviewCount: 519,
    estimatedDeliveryMinutes: 30,
    deliveryWindow: '25–35 min',
    deliveryFee: 85,
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
];

export const ETHIOPIAN_FEATURED_DISH: CuratedMenuItem = {
  id: 'dish-mesob-grand-feast',
  restaurantId: 'rest-agew-mesob',
  categoryId: 'cat-wats',
  category: ETHIOPIAN_CATEGORIES[0],
  restaurant: {
    id: 'rest-agew-mesob',
    name: 'Agew Mesob House',
    slug: 'agew-mesob-house',
  },
  name: 'Mesob Grand Injera Feast',
  description:
    'Signature sharing platter on 100% ivory teff injera with slow-braised Doro Wat, Key Wat, lentil stew, gomen, and fresh ayib.',
  price: 680,
  deliveryFee: 75,
  image: BRAND_IMAGES.heroMesobFeast,
  isAvailable: true,
  preparationTime: 25,
  filterTags: ['chef_picks', 'wats_injera'],
  createdAt: NOW_ISO,
  updatedAt: NOW_ISO,
};

export const ETHIOPIAN_POPULAR_DISHES: CuratedMenuItem[] = [
  {
    id: 'dish-special-doro-wat',
    restaurantId: 'rest-agew-mesob',
    categoryId: 'cat-wats',
    category: ETHIOPIAN_CATEGORIES[0],
    restaurant: {
      id: 'rest-agew-mesob',
      name: 'Agew Mesob House',
      slug: 'agew-mesob-house',
    },
    name: 'Special Doro Wat with Ayib',
    description:
      'Slow-simmered berbere chicken drumstick stew with spiced hard-boiled egg, cool artisanal ayib cheese, and soft teff injera.',
    price: 680,
    deliveryFee: 75,
    image: BRAND_IMAGES.heroMesobFeast,
    isAvailable: true,
    preparationTime: 25,
    filterTags: ['chef_picks', 'wats_injera'],
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'dish-shekla-beef-tibs',
    restaurantId: 'rest-shekla-grill',
    categoryId: 'cat-tibs',
    category: ETHIOPIAN_CATEGORIES[1],
    restaurant: {
      id: 'rest-shekla-grill',
      name: 'Shekla Clay Grill',
      slug: 'shekla-clay-grill',
    },
    name: 'Sizzling Shekla Beef Tibs',
    description:
      'Tender cubed beef seared over charcoal in a clay shekla with rosemary, red onions, green chili, and house awaze dip.',
    price: 650,
    deliveryFee: 65,
    image: BRAND_IMAGES.dishSheklaTibs,
    isAvailable: true,
    preparationTime: 20,
    filterTags: ['chef_picks', 'tibs_kitfo'],
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'dish-gurage-kitfo-platter',
    restaurantId: 'rest-gurage-kitfo',
    categoryId: 'cat-kitfo',
    category: ETHIOPIAN_CATEGORIES[2],
    restaurant: {
      id: 'rest-gurage-kitfo',
      name: 'Gurage Kitfo & Gomen',
      slug: 'gurage-kitfo-gomen',
    },
    name: 'Special Gurage Kitfo Platter',
    description:
      'Hand-minced lean beef gently warmed in spiced niter kibbeh and mitmita, paired with creamy ayib, gomen, and kocho.',
    price: 740,
    deliveryFee: 85,
    image: BRAND_IMAGES.dishGurageKitfo,
    isAvailable: true,
    preparationTime: 22,
    filterTags: ['chef_picks', 'tibs_kitfo'],
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'dish-beyaynetu-fasting',
    restaurantId: 'rest-agew-mesob',
    categoryId: 'cat-fasting',
    category: ETHIOPIAN_CATEGORIES[3],
    restaurant: {
      id: 'rest-agew-mesob',
      name: 'Agew Mesob House',
      slug: 'agew-mesob-house',
    },
    name: 'Beyaynetu Fasting Feast',
    description:
      'Vibrant plant-based platter featuring misir wat, kik alicha, shiro tegamino, beetroot salad, and gomen over fresh injera.',
    price: 390,
    deliveryFee: 75,
    image: BRAND_IMAGES.dishBeyaynetuFasting,
    isAvailable: true,
    preparationTime: 18,
    filterTags: ['chef_picks', 'wats_injera', 'under_500'],
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'dish-honey-chechebsa',
    restaurantId: 'rest-shekla-grill',
    categoryId: 'cat-breakfast',
    category: ETHIOPIAN_CATEGORIES[4],
    restaurant: {
      id: 'rest-shekla-grill',
      name: 'Shekla Clay Grill',
      slug: 'shekla-clay-grill',
    },
    name: 'Honey Spiced Chechebsa',
    description:
      'Flaky flatbread torn warm and tossed with spiced niter kibbeh, berbere, and golden highland forest honey.',
    price: 290,
    deliveryFee: 65,
    image: BRAND_IMAGES.categoryBreakfastChechebsa,
    isAvailable: true,
    preparationTime: 15,
    filterTags: ['under_500'],
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
  {
    id: 'dish-jebena-buna',
    restaurantId: 'rest-gurage-kitfo',
    categoryId: 'cat-buna',
    category: ETHIOPIAN_CATEGORIES[5],
    restaurant: {
      id: 'rest-gurage-kitfo',
      name: 'Gurage Kitfo & Gomen',
      slug: 'gurage-kitfo-gomen',
    },
    name: 'Traditional Jebena Buna Flask',
    description:
      'Freshly roasted single-origin Yirgacheffe coffee brewed in clay jebena, packed hot with toasted kolo barley snack.',
    price: 140,
    deliveryFee: 85,
    image: BRAND_IMAGES.categoryEthiopianBuna,
    isAvailable: true,
    preparationTime: 10,
    filterTags: ['under_500'],
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  },
];
