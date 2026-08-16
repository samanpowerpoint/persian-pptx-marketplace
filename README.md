# Persian PowerPoint Marketplace

A premium, Persian-language (RTL) marketplace for downloadable PowerPoint
(.pptx) presentations. Single-admin catalog, no courses, no video, no user
uploads — see `docs/SRS.md` for the full specification (this is ADR-0, see
`docs/adr/0000-foundational-architecture.md`).

## Status

**Phase 0 — Foundations.** Monorepo, Docker Compose dev stack, CI skeleton,
full Prisma schema + initial migration, shared-types, env validation, and
the approved design token spec. No storefront or admin screens exist yet —
those begin in Phase 1 per the roadmap in `docs/SRS.md` §11.

## Prerequisites

- Node.js 20+ (see `.nvmrc`)
- pnpm 9.12+ (`corepack enable` will pick up the version pinned in `package.json`)
- Docker + Docker Compose

## Getting started

```bash
# 1. Install dependencies
pnpm install

# 2. Start the dev infrastructure (Postgres w/ pgvector, Redis, Meilisearch, MinIO)
docker compose -f infra/docker-compose.yml up -d

# 3. Copy env template and fill in local values
cp .env.example .env.development

# 4. Generate the Prisma client and apply migrations
pnpm db:generate
pnpm db:migrate

# 5. Seed default categories + feature flags
pnpm db:seed

# 6. Run everything
pnpm dev
```

## Monorepo layout

```
apps/
  web/       Next.js frontend (storefront + admin UI) — Phase 1 onward
  api/       NestJS backend
  worker/    BullMQ background job processors
packages/
  database/  Prisma schema, migrations, client + soft-delete/audit middleware
  env/       Boot-time environment variable validation (Zod)
  shared-types/  Types/DTOs shared between frontend and backend
  config/    Shared ESLint/Prettier/TypeScript/Jest config + design tokens
infra/       Docker Compose, deployment configs
docs/        SRS, ADRs, design tokens
```

## Common commands

| Command | What it does |
|---|---|
| `pnpm dev` | Run all apps in dev mode |
| `pnpm build` | Build all apps/packages (Turborepo-cached) |
| `pnpm lint` | Lint every package |
| `pnpm typecheck` | Type-check every package |
| `pnpm test` | Run unit/integration tests everywhere |
| `pnpm format` | Format the whole repo with Prettier |
| `pnpm db:migrate` | Apply Prisma migrations in dev |
| `pnpm db:studio` | Open Prisma Studio against the local DB |

## Conventions

- **Environment variables**: never read `process.env` directly outside
  `packages/env` — see `docs/SRS.md` §20.
- **Commits**: Conventional Commits, enforced by commitlint on every commit.
- **No placeholder code**: a module isn't merged with a `TODO` in a
  reachable production code path — see `docs/SRS.md` §16.
