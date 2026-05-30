# AGENTS.md — Warehouse-Copilot

## Architecture
- **Frontend** → Vite dev server (port 3000) / preview (port 3000 inside container, mapped to 3002)
- **Backend** → Express (port 4000) via ts-node-dev in dev, `node dist/index.js` in prod
- **Database** → PostgreSQL 15 (port 5434 host-side), Prisma ORM
- **All three** run via Docker Compose. Backend depends on postgres being healthy.

## Key commands (dev)
```bash
# from repo root — build & start everything
docker compose up --build -d

# rebuild just one service
docker compose up --build -d frontend   # or backend

# exec into a container
docker compose exec -T backend npx prisma db push --accept-data-loss

# backend dev (local, no Docker)
cd backend; npm run dev   # ts-node-dev, port 4000

# frontend dev (local, no Docker)
cd frontend; npm run dev  # Vite, port 3000
```

## Prisma quirks
- **No migration files exist** — schema changes use `prisma db push --accept-data-loss`.
- `prisma migrate dev` fails in Docker (non-interactive). Use `db push` instead.
- After editing `schema.prisma`, rebuild the backend container so Prisma Client regenerates.
- `VehicleBreakdown` has `@onDelete(Cascade)` on vehicleId — deleting a vehicle removes its breakdowns.

## Frontend conventions
- **No `id` or `name` attributes** on form `<input>` / `<select>` elements — never add them.
- Vite/esbuild does NOT support `</>` fragment syntax directly in some edge cases — use `<div>` or `<React.Fragment>`.
- Token stored in `sessionStorage` (key = `token`). Axios client (`client.ts`) auto-attaches Bearer header.
- Arabic RTL: every page root has `dir="rtl"`.
- Routes in `src/App.tsx` — add new route imports and `<Route>` entries there.

## Auth & roles
6 roles: `ADMIN`, `SECTION_CHIEF`, `USER`, `REGION_CHIEF`, `BATTALION_COMMANDER`, `DISTRICT_MANAGER`
- ADMIN + monitoring roles redirect from `/` to `/monitoring`
- `PrivateRoute` component wraps every protected route
- Default admin login: `admin@gn.tn` / `admin123`
- Test users: `user001@gn.tn` … `user030@gn.tn` / `user123` (5 per role)

## Backend structure
```
backend/src/
  index.ts          — entry point
  app.ts            — Express app setup
  routes/index.ts   — all route groups wired here
  controllers/      — HTTP handlers (thin, delegate to services)
  services/         — business logic with Prisma queries
  validation/       — Zod schemas
  middleware/       — authGuard, monitoringGuard, RLS via securityUnit
```
Routes are under `/api/*` (e.g. `/api/vehicles`).

## Data model highlights
- `Entity` has `category` (الادارات المركزية / الوحدات الأمنية / مزود / أخرى), `parentAdministration`, `propertyStatus`
- `Vehicle` status: `OPERATIONAL` | `BROKEN`. `VehicleBreakdown` tracks repair history.
- `Distribution` → `DeliveryReceipt` (1:1). Receipt has DRAFT / APPROVED / CANCELLED status.
- `FuelRecord` unique on `[vehicleId, month, year]`
- Row-Level Security: most models have a `securityUnit` string field; middleware scopes queries.

## Testing
- No test suite or CI found. No lint/typecheck scripts in package.json.
