FROM node:22-alpine AS base
WORKDIR /usr/src/app

# Prisma's query engine needs OpenSSL, which isn't present on bare Alpine.
RUN apk add --no-cache openssl

# Install dependencies first so they're cached across rebuilds.
# Dev deps (prisma CLI) are kept so `prisma migrate deploy` can run at
# container start; only @prisma/client is actually needed by the app code.
COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY src ./src
RUN mkdir -p logs

ENV NODE_ENV=production
EXPOSE 3000

# Applies any pending migrations before starting the bot/API. Retries for
# up to a minute in case Postgres (or this container's own networking,
# right after a crash-restart) isn't fully ready yet.
CMD ["sh", "-c", "for i in $(seq 1 20); do npx prisma migrate deploy && break; echo 'Database not ready yet, retrying in 3s...'; sleep 3; done && node src/server.js"]
