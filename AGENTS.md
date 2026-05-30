# AGENTS.md — Warehouse-Copilot

## Architecture
- **Frontend** → Vite dev server (port 5173) / Docker preview (port 3000 inside, mapped to 3002)
- **Backend** → Express (port 4000) via `ts-node-dev` in dev, `node dist/index.js` in Docker
- **Database** → PostgreSQL 15 (port 5434 host-side), Prisma ORM
- **All three** via Docker Compose. Backend depends on postgres healthcheck.

## Key commands (dev)
```bash
# from repo root — build & start everything
docker compose up --build -d

# rebuild just one service
docker compose up --build -d frontend   # or backend

# exec into backend container to push schema changes
docker compose exec -T backend npx prisma db push --accept-data-loss

# backend dev (local, no Docker)
cd backend; npm run dev   # ts-node-dev, port 4000

# frontend dev (local, no Docker)
cd frontend; npm run dev  # Vite, port 5173
```

## Prisma quirks
- **No migration files** — use `prisma db push --accept-data-loss` (never `prisma migrate dev`, it fails in Docker non-interactively).
- After editing `schema.prisma`, rebuild the backend container so Prisma Client regenerates.
- Seed via `node seed.js` (not `npx prisma db seed`).
- `@onDelete(Cascade)` on `vehicleId` (VehicleBreakdown), `entityId` (Property), `budgetId` (SupplyRequest, BudgetExpense).

## Auth & roles
8 roles: `ADMIN`, `SECTION_CHIEF`, `USER`, `REGION_CHIEF`, `BATTALION_COMMANDER`, `DISTRICT_MANAGER`, `DEPARTMENT_MANAGER`, `ADMINISTRATION_HEAD`
- ADMIN + monitoring roles redirect from `/` → `/monitoring` and have hidden sidebar
- Token in `sessionStorage` (key = `token`). Axios client (`client.ts`) auto-attaches Bearer.
- Default login: `admin@gn.tn` / `admin123`
- Test users: `user001@gn.tn` … `user030@gn.tn` / `user123` (5 per role)

## Frontend conventions
- **No `id` or `name` attributes** on form `<input>` / `<select>` elements — never add them.
- Vite/esbuild does NOT support `</>` fragment syntax in some edge cases — use `<div>` or `<React.Fragment>`.
- Arabic RTL: every page root has `dir="rtl"`.
- Routes added in `src/App.tsx` — import + `<Route>`.
- `PrivateRoute` component wraps every protected route.

## Backend structure
```
backend/src/
  index.ts          — entry point, starts Express
  app.ts            — Express app setup (middleware, routes)
  routes/index.ts   — all route groups wired here under /api/*
  controllers/      — thin HTTP handlers, delegate to services
  services/         — business logic with Prisma queries
  validation/       — Zod schemas
  middleware/       — authGuard, monitoringGuard, RLS via securityUnit
```

## Data model highlights (18 models)
- `Entity` has `category` (الادارات المركزية / الوحدات الأمنية / مزود / أخرى), `parentAdministration`, `propertyStatus`
- `Property` is 1:1 with Entity (`@unique` on entityId), upserted via POST `/properties/entity/:entityId`
- `Vehicle` status: `OPERATIONAL` | `BROKEN`. `VehicleBreakdown` tracks repair history (timeline preserved after repair).
- `Distribution` → `DeliveryReceipt` (1:1). Receipt has DRAFT / APPROVED / CANCELLED status.
- `FuelRecord` unique on `[vehicleId, month, year]`
- Row-Level Security: most models have a `securityUnit` string field; middleware scopes queries.
- `MONITORING_ROLES` (REGION_CHIEF, BATTALION_COMMANDER, DISTRICT_MANAGER, DEPARTMENT_MANAGER, ADMINISTRATION_HEAD) are read-only, see different sidebar/screens.

## Environment
- `.env.example` has template; `.env` is in `.gitignore`
- No CI, no tests, no linter/formatter/typecheck scripts.
