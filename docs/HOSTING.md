# Хостинг: Vercel и контейнер

Чат А2а (ADR 0001 §2.5, `docs/ARCH_PLAN.md` §3). Один и тот же код запускается на Vercel (основной хост, превью PR) и как обычный
Docker-контейнер (Yandex Cloud kz1 и любая ВМ / Kubernetes). Всё, что приложение знает о месте запуска, — в порте `lib/hosting`;
`VERCEL_*` и `x-vercel-*` вне него не читаются (сторож — `lib/hosting/hosting.test.ts`, исключение — `scripts/vercel-ignore.mjs`,
шаг сборки самого Vercel).

## Запуск

```bash
docker build -t kniga-semyi \
  --build-arg GIT_SHA=$(git rev-parse HEAD) \
  --build-arg NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co .      # оба аргумента необязательны, секретов в них нет
docker run -d --name kniga -p 3000:3000 --env-file prod.env kniga-semyi
curl -s localhost:3000/api/health                                     # {"status":"ok", …}
```

- Образ: `Dockerfile`, три этапа (зависимости → `next build` с `output: "standalone"` → рабочий образ `node:22-bookworm-slim`, запуск
  `node server.js` от пользователя `node`). Платформы: `linux/amd64` и `linux/arm64` (`docker buildx build --platform …`).
- Секретов в образе нет: ни ключей, ни адресов баз. `.dockerignore` не пускает в контекст `.env*`; CI проверяет `ENV` образа и
  отсутствие файлов окружения. Всё — переменными при запуске (`--env-file`, секреты оркестратора).
- `NEXT_PUBLIC_SUPABASE_URL` как аргумент сборки нужен только клиентскому коду (подсказка браузеру `preconnect` к хранилищу при
  записи); сервер читает его при запуске. Не задан при сборке — всё работает, без подсказки.
- Проверка: workflow `container` (`.github/workflows/container.yml`) — `docker build`, запуск на локальной базе Supabase,
  `AI_MODE=mock`, `/api/health` = ok (`db: ok`, `region`, `commit`), страна на `/start` из заголовка балансировщика, в образе нет
  секретов; печатает размер образа. Идёт на PR, где менялось что-то из образа, и вручную; `arm64=true` в ручном запуске — ещё и
  сборка `linux/arm64` под QEMU.

## Переменные

Обязательные для работы — те же, что на Vercel (`.env.example`: Supabase, `ADMIN_PIN`, ключи ИИ, `TOKEN_PEPPER`, `CRON_SECRET` …).
Новые (порт Hosting) — все необязательные; на Vercel их нет, там действуют `VERCEL_*` как раньше:

| Переменная | Что делает | Вместо (Vercel) | Если нет |
| --- | --- | --- | --- |
| `APP_ENV` | `production` \| `preview` \| `development` — прод, staging, локально | `VERCEL_ENV` | `development`; в собранном контейнере — `production`, как и любое непонятное значение (#1796, метка `APP_CONTAINER=1` в Dockerfile) |
| `APP_ORIGIN` | **единый адрес сайта** (Л1): QR книги, письма, canonical / sitemap, ссылки в админке и киоске; на Vercel-проде — домен и редирект `*.vercel.app` → домен (`docs/LAUNCH.md`) | на превью Vercel — всегда `VERCEL_BRANCH_URL` / `VERCEL_URL` (даже при заданном `APP_ORIGIN`), иначе `PROD_URL` | `PROD_URL` |
| `APP_COMMIT` | коммит выкладки; в `/api/health` — первые 7 знаков | `VERCEL_GIT_COMMIT_SHA` | `local` (образ: `--build-arg GIT_SHA`) |
| `REGION` | регион хоста (`kz1`, `eu1` …); в `/api/health` → `region` | `VERCEL_REGION` | `local` |
| `GEO_COUNTRY_HEADER` | имя заголовка со страной клиента, который ставит ваш прокси / балансировщик | `x-vercel-ip-country` | запасные имена (ниже) |
| `JOBS_STEP_BUDGET_MS` | бюджет одного шага тяжёлых заданий (`jobs_heavy`: PDF книги, большой архив), мс, 10 000 … 86 400 000; тик = шаг + 2 с | всегда 50 с (Vercel эту переменную игнорирует) | 50 000 |
| `EXPORT_MAX_BYTES` | предел размера архива «Экспорт книги», байты (1 МиБ … 3,5 ГиБ); больше — «не получилось» и письмо | — | 400 МиБ; 3,5 ГиБ, если поднят бюджет шага |
| `PORT`, `HOSTNAME` | порт и адрес сервера (в образе `3000` и `0.0.0.0`) | — | — |

Приоритет: переменная контейнера → переменная Vercel → значение по умолчанию. Страна клиента (`geoCountry`) ищется по заголовкам:
`GEO_COUNTRY_HEADER` (если задан), `x-vercel-ip-country`, `cf-ipcountry`, `x-geo-country`, `x-country-code`; двухбуквенный код, `XX`
и `T1` (неизвестно) — как «нет». Нет заголовка — `null`: форма `/start` предзаполняет KZ (`families.region`, чат 2C-1; человек
подтверждает или меняет). Заголовок должен затираться прокси — клиент не должен задавать его сам; но это подсказка для формы,
не проверка доступа.

На проде в контейнере задайте как минимум `APP_ENV=production`, `APP_ORIGIN`, `REGION`, `PROD_URL` (его читают скрипты и cron-ручки).

## Что нужно от прокси / балансировщика

- TLS и редирект на https — снаружи; контейнер слушает http.
- Заголовки `Host` или `X-Forwarded-Host` и `X-Forwarded-Proto`: по ним строятся абсолютные ссылки в запросах (QR, киоск, админка).
- `X-Forwarded-For` — клиентский адрес для счётчика попыток входа (`/admin/ai`): прокси должен перезаписывать заголовок, а не дописывать.
- Запрос тика `/api/cron/tick` держится до шага + 2 с: при `JOBS_STEP_BUDGET_MS` прокси / балансировщик должен ждать ответ ≥ шаг + 15 с (иначе
  обрыв ответа — задание всё равно доработает, но тик увидит ошибку).
- Остановка контейнера — с паузой (`SIGTERM` + ≥ 30 с): задачи `after()` дорабатывают на живом Node-сервере, обрыв теряет только
  повторяемое (шаги конвейера перезапускаются тиком).
- Кэш статики `/_next/static/*` и `public/` отдаёт сам Node; перед ним нужен CDN / кэширующий прокси — на Vercel это делает их CDN.

## Что не работает (или работает иначе) вне Vercel

- **`maxDuration` и `vercel.json` (`functions`, `regions: fra1`, `ignoreCommand`, `git.deploymentEnabled`)** — на контейнер не действуют: лимита
  60 с у ручек нет (ограничивает только таймаут прокси — поставьте ≥ 65 с); регион задаётся местом запуска и меткой `REGION`.
- **Превью PR и staging** остаются на Vercel (`APP_ENV` там не нужен). Свои превью в контейнере не поднимаются.
- **Фон и таймеры** — не часть А2а: `pg_cron` Supabase и GitHub Actions по-прежнему зовут `/api/cron/*` по `PROD_URL`; чтобы они
  били в контейнер, `PROD_URL` и секреты (`CRON_SECRET`) должны смотреть на него (чат А2б решает, чем заменить таймеры).
- **Бот и админка:** ссылки «Vercel → Environment Variables» в текстах (`BOT_VERCEL_URL`, подсказка про `ADMIN_PIN`) и лимиты Vercel
  в боте относятся к Vercel; в контейнере переменные задаются оркестратором — тексты не менялись (поведение на Vercel прежнее).
- **Память и процессор:** сборка PDF книги (`@react-pdf`) и обработка аудио идут в процессе сайта; вторая роль `worker` из ADR
  (§2.5) не выделена — один образ, одна роль `web`. Нужный объём памяти не измерялся — на старте брать ≥ 1 ГиБ и смотреть.
- **Хранилище и база** — Supabase или, с С2, обычный Postgres и S3 без Supabase (раздел ниже).
- **`next start`:** при `output: "standalone"` Next предупреждает, что запускать надо `node server.js`; CI-сайт (`npm run start`, e2e)
  это предупреждение игнорирует и работает.

## Без Supabase: обычный Postgres и S3 (С2)

Режим включается сам, когда заданы `DATABASE_URL` и `STORAGE_DRIVER=s3`, а `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` — нет (`isPlainPostgres()` в `lib/env.ts`; у региона — те же переменные с приставкой,
`isPlainRegion`). Все области `lib/db` идут через Kysely, какие бы флаги ни стояли; `/api/health` → `db_kind: "postgres"`. На Vercel Supabase задан — там ничего не меняется.

- **Что мешало до С2:** «нет клиента supabase-js» код понимал как «базы нет» и молча писал в память процесса (вопросы родных, расход ИИ, очередь), тик отвечал 503. Теперь клиент — заглушка (`lib/db/plain.ts`): база
  есть, а случайный вызов supabase-js падает с понятной ошибкой, а не теряет данные.
- **Миграции** — `deploy/kz1/ops/migrate.sh`: те же файлы `supabase/migrations`, без прав суперпользователя. Роли `service_role`, `region_index_reader`, `keystore_app`, `eval_reader` заводит консоль облака.
- **Таймеры** — `pg_cron` не нужен: минутный `POST /api/cron/tick` (`deploy/kz1/ops/tick.sh`), флаг `jobs_v2` включён.
- **`LISTEN_SECRET` обязателен**: без Supabase его не из чего вывести, а им подписаны QR печатных книг.
- Развёртывание целиком — `deploy/kz1/README.md`; проверка — workflow `kz1`.

## Как устроено в коде

- `next.config.ts`: `output: "standalone"`, когда нет `VERCEL` — сборка на Vercel не меняется.
- `lib/hosting/index.ts`: `appEnv()`, `appEnvRaw()`, `siteUrl()` (+ `siteUrlSource()`, `parseOrigin()`, `canonicalHostRedirects()` — Л1), `commit()`, `region()`, `isVercel()`, `geoCountry(headers)`.
  `lib/env.ts` (`env.vercelEnv()`, `env.prodUrl()`), `/api/health`, `/start`, `lib/demo`, `lib/privacy`, `lib/bot/config` читают окружение
  только через него.
- Что не переносилось: `scripts/vercel-ignore.mjs` (шаг сборки Vercel), workflow `smoke`, `staging-sync`, ссылки на `*.vercel.app` в
  комментариях.
