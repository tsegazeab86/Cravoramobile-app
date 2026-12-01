# CRAVORA — Entity-Relationship Diagram (Stage 2)

> Matches the implemented Prisma schema in `backend/prisma/schema.prisma`.

```mermaid
erDiagram
    User {
        uuid id PK
        string fullName
        string email UK
        string passwordHash
        string phone
        UserRole role
        boolean isActive
        datetime emailVerifiedAt
        datetime deletedAt
        datetime createdAt
        datetime updatedAt
    }

    CustomerProfile {
        uuid id PK
        uuid userId FK,UK
        string profileImage
        datetime createdAt
        datetime updatedAt
    }

    RestaurantOwnerProfile {
        uuid id PK
        uuid userId FK,UK
        datetime createdAt
        datetime updatedAt
    }

    RiderProfile {
        uuid id PK
        uuid userId FK,UK
        string vehicleType
        string vehicleRegistration
        RiderAvailabilityStatus availabilityStatus
        datetime createdAt
        datetime updatedAt
    }

    RefreshToken {
        uuid id PK
        uuid userId FK
        string tokenHash UK
        string userAgent
        string ipAddress
        datetime expiresAt
        datetime revokedAt
        uuid replacedByTokenId FK
        datetime createdAt
    }

    PasswordResetToken {
        uuid id PK
        uuid userId FK
        string tokenHash UK
        datetime expiresAt
        datetime usedAt
        datetime revokedAt
        datetime createdAt
    }

    RestaurantCategory {
        uuid id PK
        string name UK
        string slug UK
        string description
    }

    Restaurant {
        uuid id PK
        uuid ownerId FK
        uuid categoryId FK
        string name
        string slug UK
        string description
        string logo
        string coverImage
        string phone
        string email
        boolean isActive
        boolean isApproved
        string openingTime
        string closingTime
        datetime deletedAt
        datetime createdAt
        datetime updatedAt
    }

    RestaurantAddress {
        uuid id PK
        uuid restaurantId FK,UK
        string country
        string city
        string region
        string street
        decimal latitude
        decimal longitude
        datetime createdAt
        datetime updatedAt
    }

    FoodCategory {
        uuid id PK
        string name
        string slug UK
        string description
        string image
        boolean isActive
    }

    MenuItem {
        uuid id PK
        uuid restaurantId FK
        uuid categoryId FK
        string name
        string description
        decimal price
        string image
        boolean isAvailable
        int preparationTime
        datetime deletedAt
        datetime createdAt
        datetime updatedAt
    }

    Cart {
        uuid id PK
        uuid customerId FK,UK
        uuid restaurantId FK
        datetime createdAt
        datetime updatedAt
    }

    CartItem {
        uuid id PK
        uuid cartId FK
        uuid restaurantId FK
        uuid menuItemId FK
        int quantity
        decimal unitPrice
        datetime createdAt
        datetime updatedAt
    }

    Order {
        uuid id PK
        uuid customerId FK
        uuid restaurantId FK
        string orderNumber UK
        decimal subtotal
        decimal deliveryFee
        decimal discount
        decimal total
        OrderStatus status
        PaymentStatus paymentStatus
        json deliveryAddressSnapshot
        string customerNote
        datetime createdAt
        datetime updatedAt
    }

    OrderItem {
        uuid id PK
        uuid orderId FK
        uuid menuItemId FK
        string itemNameSnapshot
        decimal unitPrice
        int quantity
        decimal lineTotal
    }

    OrderStatusHistory {
        uuid id PK
        uuid orderId FK
        OrderStatus status
        string note
        uuid changedById FK
        datetime createdAt
    }

    Delivery {
        uuid id PK
        uuid orderId FK,UK
        uuid riderId FK
        DeliveryStatus status
        datetime assignedAt
        datetime pickedUpAt
        datetime deliveredAt
        datetime createdAt
        datetime updatedAt
    }

    Payment {
        uuid id PK
        uuid orderId FK,UK
        decimal amount
        PaymentMethod method
        PaymentStatus status
        string transactionReference UK
        datetime paidAt
        datetime createdAt
        datetime updatedAt
    }

    Review {
        uuid id PK
        uuid customerId FK
        uuid restaurantId FK
        uuid orderId FK,UK
        int rating
        string comment
        datetime createdAt
        datetime updatedAt
    }

    Notification {
        uuid id PK
        uuid userId FK
        string title
        string message
        NotificationType type
        boolean isRead
        datetime createdAt
    }

    User ||--o| CustomerProfile : "has customer profile"
    User ||--o| RestaurantOwnerProfile : "has owner profile"
    User ||--o| RiderProfile : "has rider profile"
    User ||--o{ RefreshToken : "holds refresh tokens"
    RefreshToken |o--o{ RefreshToken : "replaced by"
    User ||--o{ PasswordResetToken : "requests password resets"
    User ||--o{ Restaurant : "owns"
    User ||--o| Cart : "has active cart"
    User ||--o{ Order : "places"
    User ||--o{ OrderStatusHistory : "changes status"
    User ||--o{ Delivery : "assigned deliveries"
    User ||--o{ Review : "writes"
    User ||--o{ Notification : "receives"

    RestaurantCategory ||--o{ Restaurant : "categorizes"
    Restaurant ||--o| RestaurantAddress : "located at"
    Restaurant ||--o{ MenuItem : "serves"
    Restaurant ||--o{ Cart : "cart for"
    Restaurant ||--o{ Order : "fulfills"
    Restaurant ||--o{ Review : "reviewed in"

    FoodCategory ||--o{ MenuItem : "groups"
    MenuItem ||--o{ CartItem : "added to (same restaurant)"
    MenuItem ||--o{ OrderItem : "snapshot source"

    Cart ||--o{ CartItem : "contains (same restaurant)"

    Order ||--o{ OrderItem : "contains"
    Order ||--o{ OrderStatusHistory : "logs"
    Order ||--o| Delivery : "delivered via"
    Order ||--o| Payment : "paid via"
    Order ||--o| Review : "rated by (matching customer & restaurant)"
```
