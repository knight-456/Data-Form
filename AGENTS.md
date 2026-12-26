# Beyond The Limits (BTL) — Monorepo Architecture & Engineering Rules

These rules apply to **every app and package** across the `beyond-the-limits-monorepo`. Follow them for all new features, refactors, and future services.

## 1. Domain-Modular Vertical Slices (Mandatory)

Never dump multiple apps or business domains into a single flat routes, controller, service, table, or repository file. Every domain (e.g., `auth`, `documents`, `tasks`, `products`, `calendar`, `storage`, `developers`, `analytics`, `activity`, `ai`, and any future app) **must** live in its own self-contained module directory so it can be extracted into an independent service later.

### Backend API (`apps/api/src/`)
```text
apps/api/src/
├── index.ts                      # Express bootstrap only
├── config.ts                     # Validated environment config
├── store.ts                      # Storage adapter composition
├── routes/
│   └── v1.ts                     # Thin composition router mounting each module ONLY
├── shared/
│   ├── middleware/               # Cross-cutting middleware (auth, validate, etc.)
│   └── utils/                    # Cross-cutting helpers (asyncHandler, errors, etc.)
└── modules/<domain>/
    ├── <domain>.routes.ts        # Express router + middleware wiring only
    ├── <domain>.controller.ts    # HTTP request/response handling only
    ├── <domain>.service.ts       # Optional: complex business logic
    └── <domain>.middleware.ts    # Optional: domain-specific guards/middleware
```
- `routes/v1.ts` may **only** import and mount module routers — zero inline endpoint handlers.
- Wrap async route handlers with `asyncHandler`.
- Validate every mutating request body with shared Zod schemas from `@repo/contracts`.

### Database (`packages/db/src/`)
```text
packages/db/src/
├── index.ts                      # Public barrel export
├── schema.ts                     # Shared domain TypeScript interfaces
├── shared/                       # Shared DB helpers (hashing, status calculators)
├── pg/
│   ├── connection.ts             # Pool + Drizzle client factory
│   ├── schema.ts                 # Re-exports all module *.table.ts files
│   ├── repository.ts             # Composes per-module repos into PostgresBtlRepository
│   └── seed.ts                   # Idempotent CLI seed runner
└── modules/<domain>/
    ├── <domain>.table.ts         # Drizzle pgTable schema for this domain only
    └── <domain>.repository.ts    # CRUD repository scoped by organizationId
```
- Every multi-tenant table must include `organizationId` and every query must scope by `organizationId`.
- Add matching SQL changes under `packages/db/drizzle/` whenever tables change.

### Web & Mobile Apps (`apps/web`, `apps/mobile`, and future apps)
- Group domain-specific UI components, hooks, types, and API helpers under the domain's own folder (colocated `_components/`, `lib/`, or feature module) instead of dumping unrelated logic into shared root files.
- Keep `apps/api` as the single source of truth for BTL business APIs. Reserve `apps/web/src/app/api/*` solely for public external feeds (e.g., `/api/medium/*`, `/api/npm/*`, `/api/github`) or Next.js-specific routes.
- Never import database clients, server secrets, or API keys directly inside client components or `apps/mobile`.

## 2. Shared Packages, Security & Auth

- **Validation (`@repo/contracts`)**: Define Zod request/response schemas once in `packages/contracts` and reuse across APIs and clients.
- **Auth & RBAC (`@repo/auth`)**:
  - Use custom HS256 JWT + `HttpOnly`, `SameSite=Lax` cookies (`btl_access_token`, `btl_refresh_token` with rotation & DB-hashed revocation).
  - Hash passwords with `scrypt` + `timingSafeEqual`.
  - Enforce `requireAuth` and `requirePermission(...)` on every private API route using the shared RBAC matrix in `@repo/auth`.
  - Never add `localStorage` auth bypasses or store/return plaintext API keys after creation (CSPRNG + SHA-256 hash at rest only).
- **No Fake Fallbacks**: Never silently mask live external feeds or production APIs with hardcoded mock data.

## 3. Git & Repository Hygiene

- Never commit build outputs (`dist/`, `build/`, `.next/`, `out/`, `.turbo/`), dependencies (`node_modules/`), environment secrets (`.env`, `.env.*` except `.env.example`), logs, coverage, Playwright reports/artifacts, IDE junk, or OS files.
- Update `.env.example` whenever a new environment variable is introduced.
- Keep `.gitignore` accurate; if a generated or secret file is accidentally tracked, untrack it with `git rm --cached`.
