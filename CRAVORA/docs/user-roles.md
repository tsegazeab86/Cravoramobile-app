# CRAVORA — User Roles & Access Control Matrix

CRAVORA enforces strict Role-Based Access Control (RBAC) across both API route guards and frontend route protections.

## 1. `SUPER_ADMIN`
- Complete platform management and oversight
- Manage user accounts and role states
- Approve, suspend, and manage restaurants
- Onboard and manage delivery riders
- Monitor and intervene in platform orders
- View platform-wide analytics and operational reports

## 2. `RESTAURANT_OWNER`
- Manage restaurant profile, hours, and address
- Create and organize food categories
- Create, update, and toggle availability of menu items & images
- Manage incoming orders (confirm, prepare, mark ready for pickup)
- View restaurant-specific sales metrics

## 3. `DELIVERY_RIDER`
- View assigned delivery dispatches
- Accept or reject delivery assignments per platform dispatch rules
- Update real-time delivery progress (picked up, in transit, delivered)
- View completed delivery history

## 4. `CUSTOMER`
- Register and authenticate securely
- Browse restaurants and filter by category
- Search food items across restaurants
- Manage shopping cart items
- Place orders and select delivery addresses
- Track order progress and view order history
- Manage personal profile and saved delivery addresses
- Submit reviews for completed orders
