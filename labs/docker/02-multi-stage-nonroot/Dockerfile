# Lab 02 — Multi-Stage Build + Non-Root User + Healthcheck
# Matches lectures s03-l15, s03-l17, s05-l03, s05-l04, s05-l05, s05-l06, s05-l07, s05-l11

# ---- Stage 1: Builder (Debian-based Node 22: includes compilers/npm tooling) ----
FROM node:22 AS builder
WORKDIR /app

# Copy manifest first so dependency layer stays cached when only app code changes
COPY package*.json ./
RUN npm install --no-audit --no-fund

COPY app.js ./
RUN npm run build && npm prune --omit=dev

# ---- Stage 2: Minimal Hardened Runtime (Alpine-based Node 22) ----
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Dedicated non-root user and group (UID/GID != 0)
RUN addgroup -S appgroup && adduser -S -G appgroup appuser

# Copy only runtime artifacts with least-privilege ownership
# (If adding production npm deps later, also copy /app/node_modules here.)
COPY --from=builder --chown=appuser:appgroup /app/package.json ./package.json
COPY --from=builder --chown=appuser:appgroup /app/app.js ./app.js
COPY --from=builder --chown=appuser:appgroup /app/build ./build

USER appuser
EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/healthz >/dev/null || exit 1

CMD ["node", "app.js"]
