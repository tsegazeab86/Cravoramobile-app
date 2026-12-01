# CRAVORA — PostgreSQL Database Design Specification (Stage 2)

> **Source of Truth:** `backend/prisma/schema.prisma`  
> **Database Engine:** PostgreSQL (via Prisma ORM)  
> **Status:** Schema improved, formatted, validated, Prisma Client generated, and initial SQL migration (`backend/prisma/migrations/20261201000000_init/migration.sql`) authored with database-level `CHECK` constraints; awaiting PostgreSQL instance provisioning for `prisma migrate deploy`.

---

## 1. Architectural & Normalization Standards

1. **UUID Primary Keys (`@db.Uuid`):** Every table uses `id String @id @default(uuid()) @db.Uuid` to prevent sequential ID enumeration and support distributed generation.
2. **Third Normal Form (3NF) with Intentional Order Snapshots:**
   - Profile attributes specific to roles are separated into `CustomerProfile`, `RestaurantOwnerProfile`, and `RiderProfile` rather than bloating `User` with nullable role-specific columns.
   - Physical restaurant location fields are isolated into `RestaurantAddress` (1:1 with `Restaurant`).
   - **Intentional Immutability Snapshots:** `Order.deliveryAddressSnapshot` (`Json` / `jsonb`) and `OrderItem.itemNameSnapshot`, `unitPrice`, and `lineTotal` preserve exact historical commercial records even if a restaurant later edits or retires a `MenuItem` (`menuItemId` uses `onDelete: SetNull`).
3. **Monetary Precision:** All currency values (`MenuItem.price`, `CartItem.unitPrice`, `Order.subtotal`, `Order.deliveryFee`, `Order.discount`, `Order.total`, `OrderItem.unitPrice`, `OrderItem.lineTotal`, `Payment.amount`) use PostgreSQL `DECIMAL(10, 2)` (`@db.Decimal(10, 2)`).
4. **Password, Token & Payment Security:**
   - `User.passwordHash` stores only bcrypt hashes — never plaintext passwords.
   - `RefreshToken.tokenHash` and `PasswordResetToken.tokenHash` store only cryptographic token hashes (e.g., SHA-256 / HMAC) — never raw refresh or reset tokens, with explicit `expiresAt`, `revokedAt`, and `usedAt` (for reset tokens) lifecycle fields. `RefreshToken.replacedByTokenId` uses an optional self-relation (`onDelete: SetNull`) so expired token pruning never fails or cascades.
   - `Payment` stores only `amount`, `method`, `status`, `transactionReference`, and `paidAt` — never card numbers, CVV, or payment gateway secrets.
5. **Relational Cross-Table Integrity (Composite Foreign Keys):**
   - **Cart Restaurant Isolation:** `MenuItem` exposes `@@unique([id, restaurantId])` and `Cart` exposes `@@unique([id, restaurantId])`. `CartItem` includes `restaurantId` and references both via composite foreign keys `(cartId, restaurantId) -> Cart(id, restaurantId)` and `(menuItemId, restaurantId) -> MenuItem(id, restaurantId)`. PostgreSQL rejects any attempt to insert a `CartItem` whose `MenuItem` belongs to a different restaurant than the `Cart`.
   - **Review Ownership & Restaurant Match:** `Order` exposes `@@unique([id, customerId, restaurantId])` and `Review` references it via composite foreign key `(orderId, customerId, restaurantId) -> Order(id, customerId, restaurantId)` while retaining `orderId @unique`. Note: `@@unique([orderId, customerId, restaurantId])` is PostgreSQL-index-redundant with `orderId @unique`, but is required by Prisma 6 (`P1012`) to preserve the 1:1 `Order.review` (`Review?`) relation over a composite foreign key.
6. **Database-Level `CHECK` Constraints (Applied in `backend/prisma/migrations/20261201000000_init/migration.sql`):**
   Because Prisma's schema DSL does not natively declare `CHECK` constraints, the initial SQL migration includes:
   - `menu_items`: `CHECK ("price" >= 0)` and `CHECK ("preparationTime" > 0)`
   - `cart_items`: `CHECK ("quantity" > 0)` and `CHECK ("unitPrice" >= 0)`
   - `orders`: `CHECK ("subtotal" >= 0 AND "deliveryFee" >= 0 AND "discount" >= 0 AND "total" >= 0)`
   - `order_items`: `CHECK ("quantity" > 0)` and `CHECK ("unitPrice" >= 0 AND "lineTotal" >= 0)`
   - `payments`: `CHECK ("amount" >= 0)`
   - `reviews`: `CHECK ("rating" BETWEEN 1 AND 5)`
   - `deliveries`: `CHECK (("status" = 'UNASSIGNED' AND "riderId" IS NULL AND "assignedAt" IS NULL) OR ("status" IN ('ASSIGNED', 'ACCEPTED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED') AND "riderId" IS NOT NULL AND "assignedAt" IS NOT NULL) OR ("status" = 'CANCELLED'))`
7. **Backend Transaction Boundaries & Validation Rules (`prisma.$transaction` + Zod):**
   - **Switching Cart Restaurants:** `Cart.customerId` is `@unique` (one active cart per customer). When adding an item from a different restaurant (`menuItem.restaurantId !== cart.restaurantId`), the backend must either prompt for confirmation or atomically delete existing `CartItem` rows, update `Cart.restaurantId`, and insert the new `CartItem` inside a transaction (otherwise the composite FK blocks updating `Cart.restaurantId` while items exist).
   - **Order Checkout & Pricing Verification:** Inside an atomic transaction: verify restaurant `isActive && isApproved && deletedAt === null`, re-read `Cart` + `CartItem`s, fetch live `MenuItem` prices, `isAvailable`, and `deletedAt === null` (never trusting client prices or stale `CartItem.unitPrice`), compute `lineTotal = unitPrice * quantity`, `subtotal = SUM(lineTotal)`, validate `discount <= subtotal + deliveryFee`, compute `total = subtotal + deliveryFee - discount`, create `Order`, `OrderItem[]`, initial `OrderStatusHistory`, `Payment` (`amount === Order.total`), and clear `CartItem[]`/`Cart`.
   - **Order & Payment Status Synchronization:** Updating `Payment.status` (`COMPLETED`, `FAILED`, `REFUNDED`), `paidAt`, and `transactionReference` must atomically update `Order.paymentStatus` in the same transaction.
   - **Order Status & Delivery Lifecycle:** Enforce valid state-machine transitions (`PENDING -> CONFIRMED -> PREPARING -> READY_FOR_PICKUP -> OUT_FOR_DELIVERY -> DELIVERED` / `CANCELLED`), insert an `OrderStatusHistory` entry, create/update `Delivery` (setting `riderId`, `assignedAt`, `pickedUpAt`, `deliveredAt` consistently with `DeliveryStatus`), verify rider role (`DELIVERY_RIDER`) and availability, update `RiderProfile.availabilityStatus` when assigned/delivered, and emit `Notification` rows atomically.
   - **Refresh Token Rotation & Replay Detection:** On token refresh, verify hash, `!revokedAt`, and `expiresAt > now()`, mark old token `revokedAt = now()` and link `replacedByTokenId` to the newly issued token inside a transaction; if a previously revoked token is reused, revoke the user's active token family.
   - **Review Submission:** Verify inside a transaction that `Order.status === DELIVERED` before inserting `Review` (the DB composite FK already enforces customer/restaurant ownership and `orderId @unique` enforces one review per order).
   - **Soft-Delete Filtering & Uniqueness:** Filter `deletedAt: null` on `User`, `Restaurant`, and `MenuItem` queries, and handle re-registration of soft-deleted `users.email` / `restaurants.slug` (anonymization on soft-delete or partial unique indexes).

---

## 2. PostgreSQL Enums

| Enum | Values |
| --- | --- |
| `UserRole` | `SUPER_ADMIN`, `RESTAURANT_OWNER`, `DELIVERY_RIDER`, `CUSTOMER` |
| `RiderAvailabilityStatus` | `AVAILABLE`, `BUSY`, `OFFLINE` |
| `OrderStatus` | `PENDING`, `CONFIRMED`, `PREPARING`, `READY_FOR_PICKUP`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED` |
| `DeliveryStatus` | `UNASSIGNED`, `ASSIGNED`, `ACCEPTED`, `PICKED_UP`, `IN_TRANSIT`, `DELIVERED`, `CANCELLED` |
| `PaymentMethod` | `CASH_ON_DELIVERY`, `ONLINE` |
| `PaymentStatus` | `PENDING`, `COMPLETED`, `FAILED`, `REFUNDED` |
| `NotificationType` | `ORDER_UPDATE`, `DELIVERY_UPDATE`, `PAYMENT_UPDATE`, `REVIEW_UPDATE`, `SYSTEM` |

---

## 3. Complete Model & Field Reference (20 Models)

### 3.1 `User` (`users`)
- **PK:** `id` (`UUID`)
- **Fields:**
  - `fullName` (`VarChar(150)`, required)
  - `email` (`VarChar(255)`, `@unique`, required)
  - `passwordHash` (`VarChar(255)`, required)
  - `phone` (`VarChar(30)`, nullable)
  - `role` (`UserRole`, default `CUSTOMER`)
  - `isActive` (`Boolean`, default `true`)
  - `emailVerifiedAt` (`DateTime`, nullable)
  - `deletedAt` (`DateTime`, nullable — soft-delete marker)
  - `createdAt` (`DateTime`, `@default(now())`)
  - `updatedAt` (`DateTime`, `@updatedAt`)
- **Indexes:** Unique index on `email`; `@@index([role, isActive])`
- **Relationships:** 1:1 `CustomerProfile`, 1:1 `RestaurantOwnerProfile`, 1:1 `RiderProfile`, 1:N `RefreshToken`, 1:N `PasswordResetToken`, 1:N `Restaurant` (`owner`), 1:1 `Cart`, 1:N `Order` (`customer`), 1:N `OrderStatusHistory` (`changedBy`), 1:N `Delivery` (`rider`), 1:N `Review` (`customer`), 1:N `Notification`

### 3.2 `CustomerProfile` (`customer_profiles`)
- **PK:** `id` (`UUID`)
- **FK:** `userId` (`UUID`, `@unique`) -> `User.id` (`onDelete: Cascade`)
- **Fields:** `profileImage` (`VarChar(500)`, nullable), `createdAt`, `updatedAt`

### 3.3 `RestaurantOwnerProfile` (`restaurant_owner_profiles`)
- **PK:** `id` (`UUID`)
- **FK:** `userId` (`UUID`, `@unique`) -> `User.id` (`onDelete: Cascade`)
- **Fields:** `createdAt`, `updatedAt`

### 3.4 `RiderProfile` (`rider_profiles`)
- **PK:** `id` (`UUID`)
- **FK:** `userId` (`UUID`, `@unique`) -> `User.id` (`onDelete: Cascade`)
- **Fields:** `vehicleType` (`VarChar(50)`, required), `vehicleRegistration` (`VarChar(50)`, nullable), `availabilityStatus` (`RiderAvailabilityStatus`, default `OFFLINE`), `createdAt`, `updatedAt`
- **Indexes:** Unique index on `userId`; `@@index([availabilityStatus])`

### 3.5 `RefreshToken` (`refresh_tokens`)
- **PK:** `id` (`UUID`)
- **FKs:**
  - `userId` (`UUID`) -> `User.id` (`onDelete: Cascade`)
  - `replacedByTokenId` (`UUID`, nullable) -> `RefreshToken.id` (`onDelete: SetNull`, self-relation `"RefreshTokenRotation"`)
- **Fields:** `tokenHash` (`VarChar(255)`, `@unique`), `userAgent` (`VarChar(500)`, nullable), `ipAddress` (`VarChar(45)`, nullable), `expiresAt` (`DateTime`), `revokedAt` (`DateTime`, nullable), `createdAt`
- **Indexes:** Unique index on `tokenHash`; `@@index([userId, revokedAt, expiresAt])`, `@@index([expiresAt])`, `@@index([replacedByTokenId])`

### 3.6 `PasswordResetToken` (`password_reset_tokens`)
- **PK:** `id` (`UUID`)
- **FK:** `userId` (`UUID`) -> `User.id` (`onDelete: Cascade`)
- **Fields:** `tokenHash` (`VarChar(255)`, `@unique`), `expiresAt` (`DateTime`), `usedAt` (`DateTime`, nullable), `revokedAt` (`DateTime`, nullable), `createdAt`
- **Indexes:** Unique index on `tokenHash`; `@@index([userId, usedAt, revokedAt, expiresAt])`, `@@index([expiresAt])`

### 3.7 `RestaurantCategory` (`restaurant_categories`)
- **PK:** `id` (`UUID`)
- **Fields:** `name` (`VarChar(100)`, `@unique`), `slug` (`VarChar(120)`, `@unique`), `description` (`Text`, nullable)
- **Relationships:** 1:N `Restaurant`

### 3.8 `Restaurant` (`restaurants`)
- **PK:** `id` (`UUID`)
- **FKs:**
  - `ownerId` (`UUID`) -> `User.id` (`onDelete: Restrict`)
  - `categoryId` (`UUID`) -> `RestaurantCategory.id` (`onDelete: Restrict`)
- **Fields:** `name` (`VarChar(150)`), `slug` (`VarChar(180)`, `@unique`), `description` (`Text`, nullable), `logo` (`VarChar(500)`, nullable), `coverImage` (`VarChar(500)`, nullable), `phone` (`VarChar(30)`), `email` (`VarChar(255)`, nullable), `isActive` (`Boolean`, default `true`), `isApproved` (`Boolean`, default `false`), `openingTime` (`VarChar(10)`), `closingTime` (`VarChar(10)`), `deletedAt` (`DateTime`, nullable), `createdAt`, `updatedAt`
- **Indexes:** Unique index on `slug`; `@@index([ownerId])`, `@@index([categoryId, isActive, isApproved])`, `@@index([isActive, isApproved])`
- **Relationships:** 1:1 `RestaurantAddress`, 1:N `MenuItem`, 1:N `Cart`, 1:N `Order`, 1:N `Review`

### 3.9 `RestaurantAddress` (`restaurant_addresses`)
- **PK:** `id` (`UUID`)
- **FK:** `restaurantId` (`UUID`, `@unique`) -> `Restaurant.id` (`onDelete: Cascade`)
- **Fields:** `country` (`VarChar(100)`), `city` (`VarChar(100)`), `region` (`VarChar(100)`, nullable), `street` (`VarChar(255)`), `latitude` (`Decimal(9,6)`, nullable), `longitude` (`Decimal(9,6)`, nullable), `createdAt`, `updatedAt`
- **Indexes:** Unique index on `restaurantId`; `@@index([city])`

### 3.10 `FoodCategory` (`food_categories`)
- **PK:** `id` (`UUID`)
- **Fields:** `name` (`VarChar(100)`), `slug` (`VarChar(120)`, `@unique`), `description` (`Text`, nullable), `image` (`VarChar(500)`, nullable), `isActive` (`Boolean`, default `true`)
- **Indexes:** Unique index on `slug`; `@@index([isActive])`
- **Relationships:** 1:N `MenuItem`

### 3.11 `MenuItem` (`menu_items`)
- **PK:** `id` (`UUID`)
- **FKs:**
  - `restaurantId` (`UUID`) -> `Restaurant.id` (`onDelete: Cascade`)
  - `categoryId` (`UUID`) -> `FoodCategory.id` (`onDelete: Restrict`)
- **Fields:** `name` (`VarChar(150)`), `description` (`Text`, nullable), `price` (`Decimal(10,2)`), `image` (`VarChar(500)`, nullable), `isAvailable` (`Boolean`, default `true`), `preparationTime` (`Int`, default `15`), `deletedAt` (`DateTime`, nullable), `createdAt`, `updatedAt`
- **Constraints & Indexes:** `@@unique([id, restaurantId])`; `@@index([restaurantId, isAvailable])`, `@@index([categoryId])`
- **Relationships:** 1:N `CartItem`, 1:N `OrderItem`

### 3.12 `Cart` (`carts`)
- **PK:** `id` (`UUID`)
- **FKs:**
  - `customerId` (`UUID`, `@unique`) -> `User.id` (`onDelete: Cascade`)
  - `restaurantId` (`UUID`) -> `Restaurant.id` (`onDelete: Cascade`)
- **Fields:** `createdAt`, `updatedAt`
- **Constraints & Indexes:** Unique index on `customerId`; `@@unique([id, restaurantId])`; `@@index([restaurantId])`
- **Relationships:** 1:N `CartItem`

### 3.13 `CartItem` (`cart_items`)
- **PK:** `id` (`UUID`)
- **FKs:**
  - `(cartId, restaurantId)` -> `Cart(id, restaurantId)` (`onDelete: Cascade`)
  - `(menuItemId, restaurantId)` -> `MenuItem(id, restaurantId)` (`onDelete: Cascade`)
- **Fields:** `restaurantId` (`UUID`), `quantity` (`Int`, default `1`), `unitPrice` (`Decimal(10,2)`), `createdAt`, `updatedAt`
- **Constraints & Indexes:** `@@unique([cartId, menuItemId])`; `@@index([menuItemId])`

### 3.14 `Order` (`orders`)
- **PK:** `id` (`UUID`)
- **FKs:**
  - `customerId` (`UUID`) -> `User.id` (`onDelete: Restrict`)
  - `restaurantId` (`UUID`) -> `Restaurant.id` (`onDelete: Restrict`)
- **Fields:** `orderNumber` (`VarChar(40)`, `@unique`), `subtotal` (`Decimal(10,2)`), `deliveryFee` (`Decimal(10,2)`, default `0.00`), `discount` (`Decimal(10,2)`, default `0.00`), `total` (`Decimal(10,2)`), `status` (`OrderStatus`, default `PENDING`), `paymentStatus` (`PaymentStatus`, default `PENDING`), `deliveryAddressSnapshot` (`Json`), `customerNote` (`Text`, nullable), `createdAt`, `updatedAt`
- **Constraints & Indexes:** Unique index on `orderNumber`; `@@unique([id, customerId, restaurantId])`; `@@index([customerId, createdAt])`, `@@index([restaurantId, status, createdAt])`, `@@index([status, createdAt])`
- **Relationships:** 1:N `OrderItem`, 1:N `OrderStatusHistory`, 1:1 `Delivery`, 1:1 `Payment`, 1:1 `Review`

### 3.15 `OrderItem` (`order_items`)
- **PK:** `id` (`UUID`)
- **FKs:**
  - `orderId` (`UUID`) -> `Order.id` (`onDelete: Restrict`)
  - `menuItemId` (`UUID`, nullable) -> `MenuItem.id` (`onDelete: SetNull`)
- **Fields:** `itemNameSnapshot` (`VarChar(150)`), `unitPrice` (`Decimal(10,2)`), `quantity` (`Int`), `lineTotal` (`Decimal(10,2)`)
- **Indexes:** `@@index([orderId])`, `@@index([menuItemId])`

### 3.16 `OrderStatusHistory` (`order_status_history`)
- **PK:** `id` (`UUID`)
- **FKs:**
  - `orderId` (`UUID`) -> `Order.id` (`onDelete: Restrict`)
  - `changedById` (`UUID`, nullable) -> `User.id` (`onDelete: SetNull`)
- **Fields:** `status` (`OrderStatus`), `note` (`Text`, nullable), `createdAt`
- **Indexes:** `@@index([orderId, createdAt])`

### 3.17 `Delivery` (`deliveries`)
- **PK:** `id` (`UUID`)
- **FKs:**
  - `orderId` (`UUID`, `@unique`) -> `Order.id` (`onDelete: Restrict`)
  - `riderId` (`UUID`, nullable) -> `User.id` (`onDelete: Restrict`)
- **Fields:** `status` (`DeliveryStatus`, default `UNASSIGNED`), `assignedAt` (`DateTime`, nullable), `pickedUpAt` (`DateTime`, nullable), `deliveredAt` (`DateTime`, nullable), `createdAt`, `updatedAt`
- **Indexes:** Unique index on `orderId`; `@@index([riderId, status])`, `@@index([status])`

### 3.18 `Payment` (`payments`)
- **PK:** `id` (`UUID`)
- **FK:** `orderId` (`UUID`, `@unique`) -> `Order.id` (`onDelete: Restrict`)
- **Fields:** `amount` (`Decimal(10,2)`), `method` (`PaymentMethod`), `status` (`PaymentStatus`, default `PENDING`), `transactionReference` (`VarChar(150)`, `@unique`, nullable), `paidAt` (`DateTime`, nullable), `createdAt`, `updatedAt`
- **Indexes:** Unique indexes on `orderId` and `transactionReference`; `@@index([status])`

### 3.19 `Review` (`reviews`)
- **PK:** `id` (`UUID`)
- **FKs:**
  - `customerId` (`UUID`) -> `User.id` (`onDelete: Restrict`)
  - `restaurantId` (`UUID`) -> `Restaurant.id` (`onDelete: Restrict`)
  - `(orderId, customerId, restaurantId)` -> `Order(id, customerId, restaurantId)` (`onDelete: Restrict`)
- **Fields:** `rating` (`Int`), `comment` (`Text`, nullable), `createdAt`, `updatedAt`
- **Constraints & Indexes:** Unique index on `orderId`; `@@unique([orderId, customerId, restaurantId])`; `@@index([customerId])`, `@@index([restaurantId, createdAt])`

### 3.20 `Notification` (`notifications`)
- **PK:** `id` (`UUID`)
- **FK:** `userId` (`UUID`) -> `User.id` (`onDelete: Cascade`)
- **Fields:** `title` (`VarChar(150)`), `message` (`Text`), `type` (`NotificationType`, default `SYSTEM`), `isRead` (`Boolean`, default `false`), `createdAt`
- **Indexes:** `@@index([userId, isRead, createdAt])`, `@@index([userId, createdAt])`

---

## 4. Delete Behavior & Soft-Delete Strategy

- **`Cascade` (Transient / Owned Auth & Cart Data):** Profile extensions (`CustomerProfile`, `RestaurantOwnerProfile`, `RiderProfile`), `RefreshToken`, `PasswordResetToken`, `RestaurantAddress`, `MenuItem` (only when a restaurant has no orders), `Cart`/`CartItem`, and `Notification`.
- **`Restrict` (Financial, Order, Delivery & Review History Protection):** `Restaurant.owner`, `Restaurant.category`, `MenuItem.category`, `Order.customer`, `Order.restaurant`, `OrderItem.order`, `OrderStatusHistory.order`, `Delivery.order`, `Delivery.rider`, `Payment.order`, `Review.customer`, `Review.restaurant`, and `Review.order`. Prevents hard-deletion of any `User`, `Restaurant`, or `Order` tied to financial, order, delivery, or review records.
- **`SetNull` (Detached Reference Preservation):** `OrderItem.menuItem` (preserves `itemNameSnapshot` and `unitPrice` if an unused menu item is removed) and `OrderStatusHistory.changedBy` (preserves audit timeline).
- **Recommended Soft-Delete Strategy:**
  - `User`, `Restaurant`, and `MenuItem` combine operational flags (`isActive`, `isAvailable`) with `deletedAt DateTime?`.
  - Soft-deleting sets `isActive = false` (or `isAvailable = false`) and `deletedAt = now()` while leaving historical foreign keys intact.
  - All standard application queries must filter `deletedAt: null` (enforced via repository helpers or Prisma Client `$extends` query extensions).
  - For unique identifiers (`User.email`, `Restaurant.slug`), either use PostgreSQL partial unique indexes (`WHERE deleted_at IS NULL`) in SQL migrations or anonymize/suffix values upon soft-delete so deleted emails/slugs can be re-registered if needed.

