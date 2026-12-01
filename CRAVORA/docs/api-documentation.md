# CRAVORA — API Documentation

> **Stage 1 Status:** Base API conventions and planned module namespaces only. No active endpoints are implemented in Stage 1.

## Base URL & Versioning

- Local base URL: `http://localhost:5000/api/v1`
- Content-Type: `application/json` (and `multipart/form-data` for validated media uploads)
- Authentication: `Authorization: Bearer <access_token>`

## Standard Response Envelope

```json
{
  "success": true,
  "message": "Operation completed",
  "data": {}
}
```

Error responses follow a uniform structure produced by the centralized error handler:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": []
}
```

## Planned API Modules

| Prefix | Module | Primary Access |
| --- | --- | --- |
| `/api/v1/auth` | Registration, login, refresh, logout | Public / Authenticated |
| `/api/v1/users` | User governance & profile lookup | `SUPER_ADMIN` / Self |
| `/api/v1/customers` | Customer profile & delivery addresses | `CUSTOMER` |
| `/api/v1/restaurants` | Storefront discovery & management | Public / `RESTAURANT_OWNER` / `SUPER_ADMIN` |
| `/api/v1/categories` | Restaurant & food categories | Public / `RESTAURANT_OWNER` / `SUPER_ADMIN` |
| `/api/v1/menu` | Menu items & item media | Public / `RESTAURANT_OWNER` |
| `/api/v1/cart` | Shopping cart lifecycle | `CUSTOMER` |
| `/api/v1/orders` | Order creation, status transitions, history | `CUSTOMER` / `RESTAURANT_OWNER` / `SUPER_ADMIN` |
| `/api/v1/payments` | Payment processing & status tracking | `CUSTOMER` / `SUPER_ADMIN` |
| `/api/v1/deliveries` | Rider dispatch & delivery tracking | `DELIVERY_RIDER` / `RESTAURANT_OWNER` / `SUPER_ADMIN` |
| `/api/v1/reviews` | Restaurant ratings & feedback | Public / `CUSTOMER` |
| `/api/v1/notifications` | In-app notifications & read receipts | Authenticated |
