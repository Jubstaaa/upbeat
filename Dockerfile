# syntax=docker/dockerfile:1

# hadolint ignore=DL3057
FROM oven/bun:1-alpine AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM oven/bun:1-alpine
# Upgrade every base package: a fixed CVE (openssl, busybox, ...) reaches the image on
# the next build instead of waiting for a new base digest.
RUN apk upgrade --no-cache
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000
COPY package.json bun.lock tsconfig.json ./
RUN bun install --frozen-lockfile --production
COPY src ./src
COPY --from=build /app/dist/client ./dist/client
USER bun
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
    CMD ["sh", "-c", "wget -q --spider http://127.0.0.1:$PORT/robots.txt"]
CMD ["bun", "src/server/entries/bun.ts"]
