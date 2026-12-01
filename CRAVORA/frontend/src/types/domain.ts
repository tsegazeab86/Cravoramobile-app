export type UserRole =
  | 'SUPER_ADMIN'
  | 'RESTAURANT_OWNER'
  | 'DELIVERY_RIDER'
  | 'CUSTOMER';

export type RiderAvailabilityStatus = 'AVAILABLE' | 'BUSY' | 'OFFLINE';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type DeliveryStatus =
  | 'UNASSIGNED'
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentMethod = 'CASH_ON_DELIVERY' | 'ONLINE';

export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export type NotificationType =
  | 'ORDER_UPDATE'
  | 'DELIVERY_UPDATE'
  | 'PAYMENT_UPDATE'
  | 'REVIEW_UPDATE'
  | 'SYSTEM';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  emailVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerProfile {
  id: string;
  userId: string;
  profileImage: string | null;
}

export interface RiderProfile {
  id: string;
  userId: string;
  vehicleType: string;
  vehicleRegistration: string | null;
  availabilityStatus: RiderAvailabilityStatus;
}

export interface SavedAddress {
  id: string;
  label: string;
  country: string;
  city: string;
  region?: string | null;
  street: string;
  instructions?: string | null;
  isDefault?: boolean;
}

export interface RestaurantCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface RestaurantAddress {
  id: string;
  restaurantId: string;
  country: string;
  city: string;
  region: string | null;
  street: string;
  latitude: number | null;
  longitude: number | null;
}

export interface Restaurant {
  id: string;
  ownerId: string;
  categoryId: string;
  category?: RestaurantCategory;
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
  address?: RestaurantAddress | null;
  averageRating?: number | null;
  reviewCount?: number;
  estimatedDeliveryMinutes?: number | null;
  deliveryFee?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface FoodCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string;
  category?: FoodCategory;
  restaurant?: Pick<Restaurant, 'id' | 'name' | 'slug'>;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  isAvailable: boolean;
  preparationTime: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: string;
  cartId?: string;
  restaurantId: string;
  menuItemId: string;
  quantity: number;
  unitPrice: number;
  menuItem: Pick<MenuItem, 'id' | 'name' | 'image' | 'isAvailable' | 'preparationTime'>;
}

export interface Cart {
  id: string | null;
  restaurantId: string | null;
  restaurantName: string | null;
  restaurantSlug: string | null;
  deliveryFee: number;
  items: CartItem[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string | null;
  itemNameSnapshot: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderStatusHistoryEntry {
  id: string;
  orderId: string;
  status: OrderStatus;
  note: string | null;
  changedById: string | null;
  createdAt: string;
}

export interface Delivery {
  id: string;
  orderId: string;
  riderId: string | null;
  status: DeliveryStatus;
  assignedAt: string | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  order?: Order;
  rider?: Pick<User, 'id' | 'fullName' | 'phone'> | null;
}

export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionReference: string | null;
  paidAt: string | null;
}

export interface Review {
  id: string;
  customerId: string;
  restaurantId: string;
  orderId: string;
  rating: number;
  comment: string | null;
  customer?: Pick<User, 'id' | 'fullName'>;
  restaurant?: Pick<Restaurant, 'id' | 'name' | 'slug'>;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  customerId: string;
  restaurantId: string;
  orderNumber: string;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryAddressSnapshot: {
    country: string;
    city: string;
    region?: string | null;
    street: string;
    instructions?: string | null;
  };
  customerNote: string | null;
  customer?: Pick<User, 'id' | 'fullName' | 'phone' | 'email'>;
  restaurant?: Pick<Restaurant, 'id' | 'name' | 'slug' | 'phone'>;
  items?: OrderItem[];
  statusHistory?: OrderStatusHistoryEntry[];
  delivery?: Delivery | null;
  payment?: Payment | null;
  review?: Review | null;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
}
