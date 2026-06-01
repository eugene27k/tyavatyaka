# syntax=docker/dockerfile:1
#
# Multi-stage build for the Тяватяка backend (API gateway).
# Build context is the MONOREPO ROOT (see docker-compose.yml) so the pnpm
# lockfile + workspace manifest are available. NOTE: a full image build is
# exercised during E0-S3/E0-S6 infra bring-up; E0-S2 only validates
# `docker compose config`.

# ---- deps: install workspace deps for the backend filter ----
FROM node:20-slim AS deps
RUN corepack enable
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/backend/package.json ./apps/backend/package.json
RUN pnpm install --filter backend... --frozen-lockfile

# ---- build: compile TypeScript -> dist ----
FROM node:20-slim AS build
RUN corepack enable
WORKDIR /repo
COPY --from=deps /repo/node_modules ./node_modules
COPY --from=deps /repo/apps/backend/node_modules ./apps/backend/node_modules
COPY tsconfig.base.json ./
COPY apps/backend ./apps/backend
RUN pnpm --filter backend run build

# ---- runtime: minimal, non-root ----
FROM node:20-slim AS runtime
ENV NODE_ENV=production
RUN useradd --create-home --uid 1001 appuser
WORKDIR /app
COPY --from=build /repo/apps/backend/package.json ./package.json
COPY --from=build /repo/apps/backend/dist ./dist
COPY --from=build /repo/node_modules ./node_modules
USER appuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:3000/api/v1/health',(r)=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"
CMD ["node", "dist/server.js"]
