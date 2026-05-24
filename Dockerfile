# ---- build ----
FROM node:22-alpine AS builder
WORKDIR /app

# Build deps for node-gyp + dev-packages for canvas
RUN apk add --no-cache \
  python3 build-base pkgconf \
  cairo-dev pango-dev freetype-dev \
  jpeg-dev giflib-dev libpng-dev librsvg-dev

ENV PYTHON=/usr/bin/python3
ENV npm_config_python=/usr/bin/python3

COPY package*.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# only prod dependencies
RUN npm prune --omit=dev

# ---- runtime ----
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV IS_DOCKER=true

# Runtime-libs for canvas (non -dev)
RUN apk add --no-cache \
                  cairo \
                  pango\
                  freetype \
                  jpeg \
                  giflib\
                  libpng\
                  librsvg \
                  build-base \
                  g++ \

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

CMD [ "node", "dist/index.js" ]