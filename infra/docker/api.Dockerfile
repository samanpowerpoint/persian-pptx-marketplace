# syntax=docker/dockerfile:1

FROM node:20-alpine AS base
RUN corepack enable
WORKDIR /repo

# --- Dependencies (cached layer) --------------------------------------------
FROM base AS deps
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml* ./
COPY packages/config/package.json packages/config/
COPY packages/env/package.json packages/env/
COPY packages/database/package.json packages/database/
COPY packages/shared-types/package.json packages/shared-types/
COPY apps/api/package.json apps/api/
RUN pnpm install --frozen-lockfile

# --- Build --------------------------------------------------------------
FROM base AS build
COPY --from=deps /repo /repo
COPY . .
RUN pnpm --filter @marketplace/database generate
RUN pnpm --filter @marketplace/api build
RUN pnpm deploy --filter @marketplace/api --prod /repo/deploy/api

# --- Runtime --------------------------------------------------------------
FROM node:20-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

# Non-root user — SRS §6 defense-in-depth even inside a container.
RUN addgroup -S app && adduser -S app -G app
COPY --from=build /repo/deploy/api/node_modules ./node_modules
COPY --from=build /repo/apps/api/dist ./dist
COPY --from=build /repo/packages/database/prisma ./prisma

USER app
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:4000/api/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "dist/main.js"]
