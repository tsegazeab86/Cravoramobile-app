# CRAVORA — System Architecture

## Monorepo Layout

CRAVORA uses an npm workspaces monorepo separating client, API, database documentation, and engineering documentation:

- `frontend/` — React 19 + TypeScript + Vite SPA styled with Tailwind CSS.
- `backend/` — Node.js + Express + TypeScript REST API backed by PostgreSQL via Prisma ORM.
- `database/` — Relational design specifications, ER diagrams, and local backup directory.
- `docs/` — Architecture, API contracts, role specifications, installation steps, and roadmap.

## Backend Layered Module Architecture

Each domain module inside `backend/src/modules/<domain>/` follows a clean separation of responsibilities:

1. **Routes (`routes/`)** — Express route definitions, authentication middleware, role guards, and request validators.
2. **Controllers (`controllers/`)** — HTTP request/response mapping without business logic leakage.
3. **Validators (`validators/`)** — Zod schemas validating `body`, `query`, and `params`.
4. **Services (`services/`)** — Domain business rules, transactions, and orchestration.
5. **Repositories (`repositories/`)** — Prisma data access encapsulation.

## Security Pipeline

Every API request traverses:
`Helmet` -> `CORS` -> `Rate Limiter` -> `JSON Body Parser` -> `JWT Auth Guard` -> `RBAC Role Guard` -> `Zod Input Validation` -> `Controller / Service` -> `Centralized Error Handler`.

## Frontend Architecture

- `services/api/` — Typed Axios client with auth token interceptors.
- `contexts/` & `hooks/` — Auth session state, cart state, and shared React hooks.
- `routes/` — Public routes and role-protected route wrappers.
- `components/` & `pages/` — Organized strictly by domain role (`public`, `auth`, `customer`, `restaurant`, `rider`, `admin`).
