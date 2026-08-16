# syntax=docker/dockerfile:1

FROM node:20-alpine AS base
RUN corepack enable
WORKDIR /repo

FROM base AS deps
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml* ./
COPY packages/config/package.json packages/config/
COPY packages/env/package.json packages/env/
COPY packages/database/package.json packages/database/
COPY apps/worker/package.json apps/worker/
RUN pnpm install --frozen-lockfile

FROM base AS build
COPY --from=deps /repo /repo
COPY . .
RUN pnpm --filter @marketplace/database generate
RUN pnpm --filter @marketplace/worker build
RUN pnpm deploy --filter @marketplace/worker --prod /repo/deploy/worker

FROM node:20-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

# LibreOffice + fonts land here in Phase 1 when the pptx-preview processor
# is added (SRS §2/§3.1) — kept out of this Phase 0 image to keep it lean
# until that processor actually exists.

RUN addgroup -S app && adduser -S app -G app
COPY --from=build /repo/deploy/worker/node_modules ./node_modules
COPY --from=build /repo/apps/worker/dist ./dist

USER app
EXPOSE 4100

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "require('http').get('http://localhost:4100/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "dist/main.js"]
