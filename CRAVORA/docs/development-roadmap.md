# CRAVORA — Development Roadmap

## Stage 1: Project Folder Structure & Configuration Foundation (Current)
- Monorepo folder hierarchy (`frontend/`, `backend/`, `database/`, `docs/`)
- Root workspace scripts and code quality configuration
- TypeScript strict configuration for frontend and backend
- Tailwind CSS v4 & brand design token foundation
- Express security middleware boundary & environment validation foundation
- Prisma PostgreSQL foundation & database architecture documentation

## Stage 2: PostgreSQL Database Design & Prisma Schema Development
- Complete Prisma schema (`schema.prisma`) covering all 18 entities, relations, enums, indexes, and decimal currency types
- Initial PostgreSQL migration setup and ER verification

## Stage 3: Backend Security, Auth & Core Infrastructure
- JWT access/refresh token services, bcrypt hashing, RBAC middleware, centralized error classes, Multer upload validation

## Stage 4: Core Domain REST APIs
- Users, Restaurants, Categories, Menu Items, Cart, Orders, Payments, Deliveries, Reviews, Notifications

## Stage 5: Frontend Foundations & Public / Auth Experience
- Router, Axios interceptors, auth context, design system components, public discovery, login/register

## Stage 6: Role-Specific Dashboards & End-to-End Integration
- Customer ordering & tracking, Restaurant Owner kitchen & menu portal, Rider dispatch portal, Super Admin console
