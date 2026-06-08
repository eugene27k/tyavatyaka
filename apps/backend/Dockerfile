# syntax=docker/dockerfile:1
#
# Multi-stage build for the Тяватяка backend (API gateway).
# Build context is the MONOREPO ROOT (see docker-compose.yml) so the pnpm
# lockfile + workspace manifest are available.
#
# pnpm is pinned via corepack prepare (the root package.json `packageManager`
# field is the source of truth) so builds are deterministic and don't depend on
# Corepack's interactive download prompt.

ARG PNPM_VERSION=9.15.0

# ---- base: pinned pnpm via corepack ----
FROM node:20-slim AS base
ARG PNPM_VERSION
RUN corepack enable && corepack prepare pnpm@${PNPM_VERSION} --activate
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
WORKDIR /repo

# ---- build: install ALL deps, compile, then produce a pruned prod bundle ----
FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/backend/package.json ./apps/backend/package.json
RUN pnpm install --filter backend... --frozen-lockfile
COPY tsconfig.base.json ./
COPY apps/backend ./apps/backend
RUN pnpm --filter backend run build
# `pnpm deploy` produces a self-contained, prod-only node_modules under /out —
# no workspace symlinks, devDependencies pruned. This is the robust way to ship
# a pnpm workspace package (avoids copying the hoisted symlink tree).
RUN pnpm --filter backend deploy --prod /out

# ---- runtime: minimal, non-root, prod-only deps ----
FROM node:20-slim AS runtime
ENV NODE_ENV=production
RUN useradd --create-home --uid 1001 appuser
WORKDIR /app
COPY --from=build /out/package.json ./package.json
COPY --from=build /out/node_modules ./node_modules
COPY --from=build /repo/apps/backend/dist ./dist
USER appuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=15s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:3000/api/v1/health',(r)=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"
CMD ["node", "dist/server.js"]
