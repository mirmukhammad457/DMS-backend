# ============================================
# Stage 1: Build
# ============================================
FROM node:22-alpine AS builder

# Native build dependencies for argon2 and openssl for Prisma
RUN apk add --no-cache python3 make g++ openssl

WORKDIR /app

# Copy package files for layer caching
COPY package.json package-lock.json ./

# Install all dependencies (dev included for build tooling)
RUN npm ci

# Copy prisma schema and generate client
COPY prisma ./prisma/
RUN npx prisma generate

# Copy source and build
COPY . .
RUN npm run build

# Prune dev dependencies, then re-install prisma + ts-node + typescript
# (needed at runtime for migrations and seed script)
RUN npm prune --omit=dev \
    && npm install prisma@5 ts-node@10 typescript@5

# ============================================
# Stage 2: Production
# ============================================
FROM node:22-alpine

# argon2 needs libstdc++ and Prisma needs openssl at runtime
RUN apk add --no-cache libstdc++ openssl

WORKDIR /app

COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules/
COPY --from=builder /app/dist ./dist/
COPY --from=builder /app/prisma ./prisma/
COPY --from=builder /app/tsconfig.json ./

COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

RUN addgroup -S appgroup && adduser -S appuser -G appgroup \
    && chown -R appuser:appgroup /app
USER appuser

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

ENTRYPOINT ["./docker-entrypoint.sh"]
