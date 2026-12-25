# А2а (ADR 0001 §2.5): приложение как обычный контейнер. Тот же код, что на Vercel; Vercel остаётся основным хостом.
# Многоэтапный образ на Node 22 (linux/amd64 и linux/arm64 — базовый образ node:22 многоархитектурный; sharp ставится
# под архитектуру сборки). Секретов в образе нет: ключи и адреса передаются при запуске (-e / --env-file), см. docs/HOSTING.md.
#
#   docker build -t kniga-semyi --build-arg GIT_SHA=$(git rev-parse HEAD) .
#   docker run --rm -p 3000:3000 --env-file .env kniga-semyi
#   docker buildx build --platform linux/amd64,linux/arm64 -t kniga-semyi .

ARG NODE_VERSION=22

# --- 1. зависимости (слой кэшируется, пока не менялся package-lock.json)
FROM node:${NODE_VERSION}-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# --- 2. сборка: next build → .next/standalone (next.config.ts: output "standalone", когда нет VERCEL)
FROM node:${NODE_VERSION}-bookworm-slim AS build
WORKDIR /app
# #1796: APP_CONTAINER=1 — непонятное или пустое APP_ENV считается production (lib/hosting): опечатка не откроет флаги и замки.
ENV NEXT_TELEMETRY_DISABLED=1 APP_CONTAINER=1
# Не секрет: публичный адрес Supabase нужен клиентскому коду (preconnect к хранилищу) — его Next зашивает в сборку.
# Не задан — сайт работает, только без подсказки браузеру.
ARG NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# --- 3. рабочий образ: только standalone-сервер, статика и public
FROM node:${NODE_VERSION}-bookworm-slim AS runtime
WORKDIR /app
ARG GIT_SHA
ENV NODE_ENV=production \
    APP_CONTAINER=1 \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    APP_COMMIT=${GIT_SHA}
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
# Живость без curl: /api/health отдаёт 200 при ok и «база не настроена», 503 — если база не отвечает.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
