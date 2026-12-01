# CRAVORA — Project Overview

## Vision

CRAVORA is a multi-role Food Delivery and Restaurant Management Platform connecting customers, restaurant owners, delivery riders, and platform administrators within a single, secure, modular system.

## Core Capabilities (Planned)

- **Customer Experience:** Discover curated local restaurants, search dishes, manage carts, place orders, track live order milestones, manage saved addresses, and leave verified reviews.
- **Restaurant Management:** Manage storefront details, organize food categories and menu items with imagery, process incoming orders through kitchen states, and monitor sales performance.
- **Rider Operations:** Receive delivery assignments, accept or decline per platform dispatch rules, update pickup and drop-off statuses, and review completed delivery history.
- **Platform Governance:** Full administrative oversight across users, restaurants, riders, orders, and platform-wide operational reports.

## Engineering Principles

1. **Strict Separation of Concerns:** Decoupled Vite/React frontend and Express/Prisma backend communicating over versioned REST APIs.
2. **Database Integrity First:** Normalized PostgreSQL schema with UUID keys, explicit constraints, decimal currency representation, and migration history.
3. **Security by Default:** Bcrypt password hashing, short-lived JWT access tokens + refresh rotation, RBAC middleware, Zod schema validation, Helmet, CORS, and rate limiting.
