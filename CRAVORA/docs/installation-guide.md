# CRAVORA — Installation & Setup Guide

## Prerequisites

- **Node.js:** v20.x or newer
- **npm:** v10.x or newer
- **PostgreSQL:** v15+ (local installation or managed PostgreSQL instance)
- **Git**

## 1. Environment Configuration

Copy the example environment templates and supply your own local configuration values:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

> Never commit `.env` files or real credentials to version control.

## 2. Install Dependencies

From the `CRAVORA/` root directory:

```bash
npm run install:all
```

## 3. Database Preparation (Stage 2+)

Once the PostgreSQL schema is authored in Stage 2 and `DATABASE_URL` is configured in `backend/.env`:

```bash
npm --prefix backend run prisma:generate
npm --prefix backend run prisma:migrate
```

## 4. Development & Verification Commands

```bash
# Run frontend and backend concurrently
npm run dev

# Build both packages
npm run build

# Run ESLint & TypeScript checks
npm run lint
npm run typecheck
```
