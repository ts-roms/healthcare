# syntax=docker/dockerfile:1.7
#
# Self-hosted images of the platform (infrastructure/self-host/README.md). Built from the repository root:
#
#   docker build -f infrastructure/self-host/Dockerfile --target api -t healthcare-api .
#
# One build stage compiles everything; each image then holds only compiled output and its production dependencies —
# no TypeScript source, tests, source maps, docs (other than the user manual the staff app serves) or git history.
# Targets: api (also runs migrations and seeds), notification-worker, integration-worker, staff, portal, kiosk.

ARG NODE_IMAGE=node:22-bookworm-slim
ARG PNPM_VERSION=10.33.0

# ---------------------------------------------------------------------------------------------------------------------
FROM ${NODE_IMAGE} AS base
ARG PNPM_VERSION
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH CI=true NEXT_TELEMETRY_DISABLED=1 NX_DAEMON=false NX_NO_CLOUD=true
RUN corepack enable && corepack prepare pnpm@${PNPM_VERSION} --activate

# ---------------------------------------------------------------------------------------------------------------------
FROM base AS build
WORKDIR /repo
COPY . .
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm install --frozen-lockfile
# NX_GENERATE_PACKAGE_JSON: the API and workers come with a package.json and lockfile of what they load at runtime.
# NEXT_OUTPUT_STANDALONE: the web apps build as standalone servers. Both are off outside this image build.
ENV NODE_ENV=production NX_GENERATE_PACKAGE_JSON=true NEXT_OUTPUT_STANDALONE=1
RUN pnpm nx run-many -t build -p api notification-worker integration-worker staff portal kiosk --output-style=static --skip-nx-cache
# The database tools as single JavaScript files (migrations, the first organization, the restricted login role, demo data).
RUN pnpm dlx esbuild@0.28.2 tools/db/migrate.ts tools/db/seed.ts tools/db/seed-demo.ts tools/db/bootstrap-app-role.ts \
      --bundle --platform=node --target=node22 --format=cjs --minify --legal-comments=none \
      --external:@node-rs/argon2 --external:pg-native --outdir=/out/tools/db
# The shared @healthcare/* libraries are compiled into each bundle: drop them from the generated package.json, so the
# image installs only the npm packages the bundle loads (installing them would copy their source in). Then add the
# packages Nx missed (complete-runtime-deps.cjs).
RUN for app in api notification-worker integration-worker; do \
      node -e 'const f=process.argv[1],p=require(f);for(const k of ["dependencies","devDependencies","optionalDependencies","peerDependencies"]){for(const n of Object.keys(p[k]||{})){if(n.startsWith("@healthcare/"))delete p[k][n];}}delete p.devDependencies;require("fs").writeFileSync(f,JSON.stringify(p,null,2));' "/repo/apps/$app/dist/package.json"; \
      node infrastructure/self-host/complete-runtime-deps.cjs "/repo/apps/$app/dist" /repo/package.json; \
    done
# Source maps embed the original source: remove them here, before anything is copied into an image.
RUN find apps -type f -name '*.map' -not -path '*/node_modules/*' -delete

# ---------------------------------------------------------------------------------------------------------------------
# Node services: the bundle, plus a production install of exactly the packages it loads.
FROM base AS node-service
ENV NODE_ENV=production
WORKDIR /app

FROM node-service AS api
COPY --from=build /repo/apps/api/dist/package.json /repo/apps/api/dist/pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm install --prod --no-frozen-lockfile --ignore-scripts
COPY --from=build /repo/apps/api/dist/ ./
COPY --from=build /repo/database/migrations ./database/migrations
COPY --from=build /out/tools ./tools
ENV PORT=3333
EXPOSE 3333
USER node
CMD ["node", "main.js"]

FROM node-service AS notification-worker
COPY --from=build /repo/apps/notification-worker/dist/package.json /repo/apps/notification-worker/dist/pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm install --prod --no-frozen-lockfile --ignore-scripts
COPY --from=build /repo/apps/notification-worker/dist/ ./
USER node
CMD ["node", "main.js"]

FROM node-service AS integration-worker
COPY --from=build /repo/apps/integration-worker/dist/package.json /repo/apps/integration-worker/dist/pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm install --prod --no-frozen-lockfile --ignore-scripts
COPY --from=build /repo/apps/integration-worker/dist/ ./
USER node
CMD ["node", "main.js"]

# ---------------------------------------------------------------------------------------------------------------------
# Web apps: Next.js standalone servers (server.js sits at apps/<app>/ inside the traced workspace).
FROM ${NODE_IMAGE} AS web
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0
WORKDIR /app

FROM web AS staff
COPY --from=build --chown=node:node /repo/apps/staff/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/staff/.next/static ./apps/staff/.next/static
COPY --from=build --chown=node:node /repo/apps/staff/public ./apps/staff/public
# Help: the user manual is read from docs/manual at runtime.
COPY --from=build --chown=node:node /repo/docs/manual ./docs/manual
ENV PORT=3000
EXPOSE 3000
USER node
WORKDIR /app/apps/staff
CMD ["node", "server.js"]

FROM web AS portal
COPY --from=build --chown=node:node /repo/apps/portal/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/portal/.next/static ./apps/portal/.next/static
COPY --from=build --chown=node:node /repo/apps/portal/public ./apps/portal/public
# Guide: chapters of the user manual are read from docs/manual at runtime.
COPY --from=build --chown=node:node /repo/docs/manual ./docs/manual
ENV PORT=3001
EXPOSE 3001
USER node
WORKDIR /app/apps/portal
CMD ["node", "server.js"]

FROM web AS kiosk
COPY --from=build --chown=node:node /repo/apps/kiosk/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/kiosk/.next/static ./apps/kiosk/.next/static
COPY --from=build --chown=node:node /repo/apps/kiosk/public ./apps/kiosk/public
ENV PORT=3002
EXPOSE 3002
USER node
WORKDIR /app/apps/kiosk
CMD ["node", "server.js"]
