# ---- build ----
FROM node:lts AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- runtime ----
FROM node:lts-slim

ENV NODE_ENV=production
ENV IS_DOCKER=true

WORKDIR /app

COPY package*.json ./
RUN npm ci --production

COPY --from=builder /app/dist ./dist

CMD [ "node", "dist/index.js" ]