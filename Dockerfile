FROM node:20-alpine AS client-build
WORKDIR /app
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/
RUN npm ci --no-audit --no-fund
COPY client/ ./client/
RUN npm --workspace client run build

FROM node:20-alpine AS server-deps
WORKDIR /app
COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/
RUN npm ci --omit=dev --no-audit --no-fund

FROM node:20-alpine AS server
WORKDIR /app

RUN apk add --no-cache wget

COPY --from=server-deps /app/node_modules ./node_modules
COPY server/ ./
COPY --from=client-build /app/client/dist ./public

RUN addgroup -S app && adduser -S app -G app && chown -R app:app /app
USER app

ENV NODE_ENV=production
ENV PORT=5000
EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O - http://127.0.0.1:5000/health/live || exit 1

CMD ["node", "src/server.js"]