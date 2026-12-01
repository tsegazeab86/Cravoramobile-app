# CRAVORA

**CRAVORA** is a full-stack Food Delivery and Restaurant Management Platform engineered with a decoupled monorepo architecture.

---

## Project Status

- **Stage 1 (Current):** Project folder structure, TypeScript foundations, Prisma PostgreSQL foundation, environment configuration templates, and architectural documentation.
- **Stage 2 (Next):** PostgreSQL database design, complete Prisma schema modeling, and migration planning.

> **Note:** No application features, dashboard interfaces, or live database connections are active at this stage.

---

## Technology Stack

### Frontend
- **React 19** + **TypeScript**
- **Vite** (build tool & dev server)
- **Tailwind CSS** (utility-first styling & design tokens)
- **React Router** (client-side routing)
- **Axios** (HTTP client)
- **Lucide React** (iconography)
- **React Hook Form** + **Zod** (form state & schema validation)

### Backend
- **Node.js** + **Express.js** + **TypeScript**
- **REST API** (modular layered architecture)
- **JWT Authentication** (`jsonwebtoken`) & **bcrypt** password hashing
- **Zod** (request payload & environment validation)
- **Security & Ops:** Helmet, CORS, Express Rate Limit, Multer (file uploads)

### Database
- **PostgreSQL**
- **Prisma ORM** & Prisma Migrations

### Tooling
- Git & GitHub, ESLint, Prettier, dotenv, npm workspaces

---

## User Roles

1. **`SUPER_ADMIN`** — Full platform governance (users, restaurants, riders, orders, platform reports).
2. **`RESTAURANT_OWNER`** — Restaurant profile, food categories, menu items, incoming order lifecycle, restaurant sales.
3. **`DELIVERY_RIDER`** — Assigned deliveries, assignment acceptance/rejection per platform rules, delivery progress updates, delivery history.
4. **`CUSTOMER`** — Registration/login, restaurant discovery, food search, cart management, checkout/ordering, order tracking & history, profile/address management, reviews.

---

## Monorepo Structure

```text
CRAVORA/
├── frontend/     # React + TypeScript + Vite client application
├── backend/      # Node.js + Express + TypeScript + Prisma REST API
├── database/     # Relational database design docs, ER diagrams, and backup store
├── docs/         # System architecture, API, role, installation, and roadmap docs
├── .editorconfig
├── .gitignore
├── package.json  # Root workspace orchestration scripts
└── README.md
```

---

## Root Scripts

Run from `CRAVORA/`:

| Script | Purpose |
| --- | --- |
| `npm run install:all` | Install dependencies for both `frontend` and `backend` |
| `npm run dev` | Run frontend and backend development servers concurrently |
| `npm run dev:frontend` | Start only the Vite frontend dev server |
| `npm run dev:backend` | Start only the Express backend dev server |
| `npm run build` | Build both frontend and backend for production |
| `npm run build:frontend` | Build only the frontend bundle |
| `npm run build:backend` | Compile backend TypeScript to `backend/dist` |
| `npm run lint` | Run ESLint checks across frontend and backend |
| `npm run typecheck` | Run TypeScript type checks across frontend and backend |

---

## Design System Tokens

- **Primary Orange:** `#F97316`
- **Deep Navy:** `#111827`
- **Background:** `#F9FAFB`
- **Surface White:** `#FFFFFF`
- **Success:** `#16A34A`
- **Error:** `#DC2626`

---

## Documentation

- [`docs/project-overview.md`](./docs/project-overview.md)
- [`docs/architecture.md`](./docs/architecture.md)
- [`docs/api-documentation.md`](./docs/api-documentation.md)
- [`docs/installation-guide.md`](./docs/installation-guide.md)
- [`docs/user-roles.md`](./docs/user-roles.md)
- [`docs/development-roadmap.md`](./docs/development-roadmap.md)
- [`database/documentation/database-design.md`](./database/documentation/database-design.md)
- [`database/documentation/er-diagram.md`](./database/documentation/er-diagram.md)
