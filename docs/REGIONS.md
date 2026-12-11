# Регионы данных: реестр, регион по умолчанию, рубильник, индексы (А2г, А2г-2, А2ж, флаг `regions_v1`)

Решение Данила 10.12: SaaS тестируем на Supabase + Vercel (регион **eu**), но переезд в другой регион должен быть
**рубильником** — сменой окружения, а не переписыванием кода. Основа — ADR 0001 §3 (что где лежит, маршрутизация,
независимость регионов) и §4 («переезд семьи»). Этот документ — как устроено в коде после А2г и что делать дальше.

## 1. Модель

| Понятие | Где | Что значит |
| --- | --- | --- |
| Страна рассказчика | `families.region` (2C-1, флаг `family_region`) | ISO alpha-2 (KZ, RU, KG, UZ, KR; ZZ — другая). Не меняется при переезде |
| Регион данных | `families.data_region` (А2г) | id региона, где **физически** лежат строки и файлы семьи: `eu`, позже `kz1`, `ru1`. Существующие и новые семьи — `eu` |
| Регион по умолчанию по стране | таблица `region_defaults` (А2г) | куда попадёт **новая** семья из страны X. Seed: все страны → `eu` |
| Реестр регионов | `lib/regions/registry.ts` | id, название, страны, статус `active` / `planned`, префикс переменных окружения |
| Регион выкладки | `DATA_REGION` (`lib/hosting` → `dataRegion()`) | к какому региону данных относится ЭТОТ сайт; не задан — `eu`. Не путать с `REGION` / `VERCEL_REGION` (площадка, fra1) |

Реестр сейчас:

| id | Статус | Страны (может принимать) | Окружение |
| --- | --- | --- | --- |
| `eu` | active | KZ, RU, KG, UZ, KR, ZZ | сегодняшние переменные без префикса (`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `STORAGE_DRIVER`, `S3_*`, `CRON_SECRET`, `PROD_URL`) |
| `kz1` | planned | KZ | `KZ1_SUPABASE_URL`, `KZ1_SUPABASE_SERVICE_ROLE_KEY`, `KZ1_DATABASE_URL`, `KZ1_STORAGE_DRIVER`, `KZ1_S3_*`, `KZ1_CRON_SECRET`, `KZ1_APP_ORIGIN` |
| `ru1` | planned | RU | то же с префиксом `RU1_` (по решению №7 ARCH_PLAN) |

**Адаптеры — только переменные окружения, не админка.** Админка (сейчас `/admin/regions`, позже суперадминка А5) видит
и меняет только *данные*: регион по умолчанию по стране, перевоз семьи. Куда смотрит регион (база, бакеты, ключи) —
секреты в Vercel Env / окружении контейнера.

### Правила выбора (`lib/regions/resolve.ts`)

- **Новая семья:** `region_defaults[страна]` → если нет строки, `region_defaults['ZZ']` → если регион не `active` или
  неизвестен — `eu`. Страны нет (флаг `family_region` выключен) — как ZZ. Без таблицы (до миграции) — `eu`.
  Пишется в `lib/db/access.ts` при создании семьи (и `/start`, и киоск идут через него); `eu` не пишется явно — это default
  колонки (до migrate колонки нет, запись упала бы).
- **Существующая семья:** `resolveRegion(family)` — `data_region`, если он известен реестру (даже `planned`: данные уже
  там, тихо читать пустую eu нельзя); иначе — регион по умолчанию её страны.
- **Маршрутизация** (флаг `regions_v1`, global, в Production выключен): точки выбора адаптера — `getDbFor(dataRegion)`
  (`lib/db`), `objectStoreFor(dataRegion)` (`lib/db/storage/server`), `jobStoreFor(dataRegion)` (`lib/jobs/client`).
  Флаг выключен или регион `eu` — ровно прежние `getDb()` / `objectStore()` / `jobStore()`. Регион не активен или нет
  обязательных переменных — `RegionUnavailableError`, а не запрос в чужую базу.
- Поле `data_region` и чтение реестра — **без флага**: поведения не меняют, пока все строки — `eu`.

**Ручки семьи (А2г-2, #980).** Регион данных семьи запроса держит область запроса `lib/db/region-scope.ts`
(`familyRegion()`): её ставит вход по ссылке (`getFamilyStore().getFamilyByToken`, `familyIdByToken`, `familyRefByToken`,
`familyLinkRevoked` — `token_index`), по id (`getFamilyById`, служебный токен `familyMatchesToken` — `family_index`) и создание
семьи (`region_defaults`). Селекторы всех областей семьи (`family`, `api`, `interview`, `pipeline`, `book`, `tree`, `entities`,
`decisions`, `tale`, `tails`, `voice`, `payments`, `cabinet`, `ai`, кэш ИИ, аналитика) берут базу как
`sqlFor(area, familyRegion())` / `getDbOrNullFor(familyRegion())`; хранилище — `objectStore()` региона запроса, очередь —
`enqueueJob` в базу региона; отметки пересборки после ответа (`after`) — в регионе, взятом при постановке. Флаг выключен,
семьи нет в индексе или регион eu — ровно прежние `getDb()` / `sqlFor(area)`. Новый код, который знает семью, берёт адаптер
через `*For(family.data_region)` или полагается на область запроса (она уже стоит после входа по ссылке).
Не по семье (сотрудники, админка, бот, качество, вход по почте) — база выкладки, как раньше.

## 2. Какие таблицы глобальные, какие региональные

Глобальная часть — без ПД, одна копия (сейчас — стек eu), в регионах — копия только для чтения (ADR 0001 §3.1, §3.3).
Региональная — по одному набору на регион, та же схема (миграции одни, workflow `migrate` с целью «регион»).

| Часть | Таблицы сейчас | Будут |
| --- | --- | --- |
| **Глобальная** (без ПД) | `region_defaults`; `family_index (family_id → region, epoch, state)` — истина о том, где семья; `token_index (HMAC токена → region)`; `account_index (HMAC почты → region)` (А2г-2); `quality_*` (банк вымышленных личностей и прогоны — реальных семей нет); `bot_users`, `bot_settings` (пульт команды, обезличен) | каталог тарифов и цен (сейчас — в коде `lib/payments`); `family_moves`, `family_move_events` (А6); учётные записи сотрудников (А5) |
| **Конфиг региона** (без ПД, своя копия у каждого региона) | `ai_routes`, `ai_providers` (у ru1 свои провайдеры, §5 ADR), `app_settings`, `voice_library`, `voice_settings`, `pin_attempts`, `jobs` (очередь и тик — свои у региона; в payload — id семей), `prices` и `org_prices` (прайс и цены центров, S1а — у региона своя валюта и центры) | бюджеты ИИ региона |
| **Региональная** (данные семей, ПД) | `families`, `storytellers`, `sessions`, `stories`, `story_texts`, `family_entities`, `family_relations`, `family_decisions`, `family_spellings`, `family_consents`, `family_tokens`, `family_word_voice`, `book_chapters`, `book_lang_consents`, `books`, `chapter_refresh`, `extras`, `demo_orders`, `orders`, `payment_events`, `entitlements` (S1а), `tale_access`, `ai_cache`, `ai_usage`, `access_log`, `product_events`, `voice_clips`, `voice_events`, `review_links`, `review_items`, `review_feedback`, `kiosk_volunteers` + все бакеты хранилища | аккаунты (почта = ПД), организации, заказы и оплаты (SaaS v3) |

**Аккаунты (решение Данила по #982, 10.12).** Аккаунт живёт в регионе своих семей; глобально — только индекс
`account_index` (HMAC почты → регион), без адреса и без имени. ADR 0001 §3.1.

**Аналитика.** Регион считает агрегаты сам (k ≥ 3) и отдаёт глобальной части числа; `/admin/regions` показывает
счётчик семей с порогом: 1–2 семьи — «<3».

## 3. Как добавить kz1 (пошагово)

1. **Инфраструктура** (А2в, Terraform): проект Postgres + PostgREST (Supabase-совместимый) или Supabase в регионе,
   бакеты шести имён (`BUCKETS`) в S3 региона, контейнер приложения (`docs/HOSTING.md`), тик фона (`docs/JOBS.md` §4).
2. **Миграции** — те же файлы: `migrate` с целью kz1 (или `supabase db push` на базу kz1). `npm run db:check` уже прогоняет их в PGlite.
3. **Окружение региона** — в Vercel Env (если eu-сайт будет ходить в kz1 при `regions_v1`) и в окружении контейнера kz1:
   - `KZ1_SUPABASE_URL`, `KZ1_SUPABASE_SERVICE_ROLE_KEY` — обязательны (без них регион «не настроен», `/api/health` → `configured: false`);
   - `KZ1_DATABASE_URL` (+ `KZ1_DATABASE_POOL_MAX`, `KZ1_DATABASE_CA_CERT`) — Kysely и очередь `jobs` на прямом Postgres;
   - `KZ1_STORAGE_DRIVER=s3`, `KZ1_S3_ENDPOINT`, `KZ1_S3_ACCESS_KEY_ID`, `KZ1_S3_SECRET_ACCESS_KEY`, `KZ1_S3_REGION`, `KZ1_S3_BUCKET_PREFIX`, `KZ1_S3_PUBLIC_BASE_URL`;
   - `KZ1_CRON_SECRET`; хост региона — строкой в `REGION_HOSTS` (`kz1=https://kz.<домен>`, §4а). `KZ1_APP_ORIGIN` читается
     только как запасной хост (предупреждение в `/api/health`, решение по #1069) — новый регион его не задаёт;
   - в самом контейнере kz1 — ещё `DATA_REGION=kz1` и те же значения без префикса (там kz1 — «свой» регион).
   - в контейнере kz1 — ещё `GLOBAL_INDEX_DATABASE_URL` (глобальная база под ролью `region_index_reader`, §4б): без него kz1
     не видит глобальные индексы.
4. **Реестр:** PR «kz1 → active» — `status: "active"` в `lib/regions/registry.ts`. До этого регион нельзя выбрать даже
   строкой в `region_defaults` (правило «planned → eu»).
5. **Проверка:** `/api/health` → `regions.registry` — у kz1 `status: active`, `configured: true`; превью с
   `FLAGS_ON=regions_v1` и тестовой семьёй, у которой `data_region = 'kz1'` (только staging): запись, глава, файлы — в базе и бакетах kz1.
6. **Новые семьи KZ → kz1:** `update region_defaults set region_id = 'kz1', updated_at = now() where country = 'KZ'` —
   с А5-1 (флаг `staff_v1`) — суперадмин в `/admin/regions` → «Регион по умолчанию по стране» (только активные регионы, строка в бот).
7. **Старые семьи KZ** остаются в eu, пока их не перевезут (§4).

## 4. Как будет работать «перевезти» (А6)

Машина состояний — ADR 0001 §4: `requested → preflight → copying → freezing → verifying → switching → grace → purging → done`
(сбой до `switching` — `aborted`, откат до `purging` — с обратной докопировкой).

- **Истина о регионе** — `family_index` (глобальная). Точка фиксации `switching` — одна операция сравнения-и-замены в нём
  (`region`, `epoch + 1`); затем `families.data_region` в целевом регионе = цель, в исходном — отметка «переехала» и 308 на хост цели.
- **Копировщик** — задания очереди `jobs` (`move:<id>:<шаг>:<курсор>`), строки по списку региональных таблиц из §2 в порядке
  внешних ключей (upsert по первичному ключу) и объекты `<family_id>/` во всех бакетах (сверка sha256), шифртекст как есть (ADR 0002 §7).
- **Суперадминка (А5 / А6):** «регион по умолчанию для новых семей по стране» — правка `region_defaults` с журналом;
  «перевезти семью / пачку» — выбор семей по `data_region` и стране (индекс `families_data_region_idx`), экран подтверждения,
  прогресс по `family_moves`. Владелец книги — тоже может запросить переезд из настроек (ADR §4).
- Без `regions_v1` переезд невозможен: маршрутизация читала бы eu. Включение флага в проде — после того как все ручки
  семьи переведены на `*For(data_region)` (А3) и есть `family_index`.

## 4а. Индексы и глобальный хост (А2г-2, #981)

- **Индексы** (миграция `20261211170000_region_index.sql`, глобальная часть = стек eu, область Kysely `regionIndex`,
  `lib/db/region-index`): `family_index`, `token_index` (ключ = `family_tokens.token_hash`, HMAC `TOKEN_PEPPER`; без id семьи),
  `account_index` (ключ = `accounts.email_hmac`, HMAC `AUTH_PEPPER`). Пишутся за `regions_v1`: создание семьи, новая ссылка
  (создание, перевыпуск, ссылка киоска), новый аккаунт (регион выкладки). Строки нет — eu. Поиск кэшируется на 60 с.
  Сбой индекса вход не роняет: поиск → eu, запись → строка в лог без значений.
- **Переезд** (А6) обновляет индекс одной операцией `moveFamilyIndex({ familyId, from, to, epoch, tokenHmacs, loginHmacs })`:
  сравнение-и-замена по `(region, epoch)`, ссылки и аккаунты семьи — в той же транзакции (Kysely).
- **Глобальный хост:** каждая страница по ссылке семьи (`/f`, `/record`, `/book`, `/checkout`, `/extras`, `/consent`,
  `/account/claim`) первой строкой зовёт `toFamilyRegion(token, путь)` — семья другого региона с хостом в `REGION_HOSTS`
  → 307 на `<хост региона><путь>` (запрос `?…` не переносится); сторож — `lib/regions/pages.test.ts`.
- **Вход по почте (А2ж, решение по #1067):** `POST /api/auth/code` отвечает одинаково (202 «код отправлен») для любой почты.
  Аккаунт другого региона с хостом: код, лимиты и проверка — в базе его региона (`authServiceFor(region)`, Kysely на
  `<ПРЕФИКС>DATABASE_URL`); после верного кода `POST /api/auth/verify` → `{ ok, redirect: "<хост>/login/continue#<билет>" }`,
  cookie здесь не ставится. Хост региона: страница `/login/continue` берёт билет из фрагмента (на сервер он не уходит), убирает
  его из адреса и отдаёт `POST /api/auth/handoff` → cookie `ks_session`. Билет — AES-256-GCM (ключ из `AUTH_PEPPER`), 60 с,
  один раз (сессия ещё не использовалась). Регион аккаунта отсюда недоступен — тот же 202 без письма (строка в лог с id региона).
- **Хост региона (решение по #1069):** `REGION_HOSTS` — единственный источник; `<ПРЕФИКС>APP_ORIGIN` — запасной, только
  если региона нет в `REGION_HOSTS`; `/api/health` → `regions.hosts` (`{ kz1: "REGION_HOSTS" | "APP_ORIGIN" }`) и
  `regions.warnings` (имена переменных, без адресов). Снять запасной путь — #1094.
- **`/start` (А2ж, #1071):** без `?country=` страница показывает шаг 0 «Где живёт рассказчик?» (GET-форма, работает без JS);
  страна → регион новой семьи (`region_defaults`); другой регион с хостом — 307 на `<хост>/start?<те же параметры>&country=XX&hop=1`
  (до имени, книги и аккаунта; с `hop` второй раз не уводим — без петли, если у хостов разные `region_defaults`). Свой регион —
  форма с отмеченной страной. `POST /api/families` со страной другого региона с хостом — 409 `other_region` и адрес `/start`
  региона (форма открывает его). Шаг 0 есть, только когда `family_region` и `regions_v1` включены и задан хотя бы один хост.
- **Окружение для включения** (Vercel Env; Production — только после staging):
  - `FLAGS_ON` += `regions_v1` — рубильник: индексы, маршрутизация ручек семьи, перенаправление;
  - `TOKEN_PEPPER` (уже есть) — один на все регионы; без него ссылки в старом режиме, индекса ссылок нет (всё — eu);
  - `AUTH_PEPPER` (уже есть, `accounts_v1`) — один на все регионы; без него нет `account_index`;
  - `REGION_HOSTS` — `kz1=https://kz.<домен>` (через запятую; только https, http — только localhost); не задан — перенаправлений нет, регион обслуживается базой региона;
  - `DATA_REGION` — регион выкладки (eu-сайт — не задавать; контейнер kz1 — `kz1`);
  - окружение регионов (`KZ1_*`, §3) — без него семья такого региона получает явную ошибку, а не чужую базу.

## 4б. Индекс в выкладке региона и фон чужих семей (А2ж, решения по #1068, #1070)

- **Чтение индекса в регионе (#1068).** Выкладка с `DATA_REGION` ≠ eu читает `family_index`, `token_index`, `account_index`
  напрямую из глобальной базы: `GLOBAL_INDEX_DATABASE_URL` (+ `GLOBAL_INDEX_DATABASE_CA_CERT`), кэш 60 с, пул 2 соединения.
  Роль — `region_index_reader` (миграция `20261212090000_region_index_reader.sql`): без входа, только `select` трёх таблиц
  индекса (RLS-политики на select). Включить — шаг Данила в SQL-редакторе глобальной базы:
  `alter role region_index_reader login password '<пароль>';` → адрес `postgres://region_index_reader:<пароль>@<хост>:5432/postgres`
  в окружение контейнера региона. Адреса нет — индекса нет (всё eu), `/api/health` → `regions.index: "missing"` и предупреждение.
  Запись индекса из региона этой ролью невозможна (`ReadOnlyRegionIndex` — отказ, строка в лог) — вопрос #1095.
- **Фон семьи другого региона (#1070).** Обслуживает её ручки eu-сайт без хоста региона — её фон в базу eu не идёт:
  - тик (`/api/cron/tick`, `runTick({ route })`): задание с `payload.family` семьи другого региона (по `family_index`) —
    в очередь jobs её региона (тот же kind / key / payload; строка здесь — `done` с `forwarded: <регион>`); очередь региона
    недоступна (planned, нет `<ПРЕФИКС>SUPABASE_*`) — ждёт 15 мин без счёта попытки (`wait_region:<регион>`);
  - `/api/cron/assemble` с семьёй: заход очереди (`refresh`) при `jobs_v2` — задание `chapter.refresh` в очередь региона, иначе
    202 «ждёт»; до базы выкладки не доходит;
  - `/api/stories/:id/process` по ссылке такой семьи — 202 `{ queued, waiting: "region" }`: шаг конвейера ведёт тик региона;
  - конвейер истории держит один экземпляр на регион (раньше — один на процесс: первая семья kz1 привязала бы его к базе kz1).

## 5. Не сделано / потом

- 308 «семья переехала» в исходном регионе и сам переезд — А6 (индекс к нему готов: `moveFamilyIndex`).
- Копия индекса в базе региона (ADR §3.3) — вместе с запуском kz1 (#1093); до того — прямое чтение (§4б).
- Запись глобального индекса из выкладки региона (новая семья / ссылка / аккаунт на хосте kz1) — не определено (вопрос #1095).
- Снять запасной `<ПРЕФИКС>APP_ORIGIN` как хост региона — #1094.
- Вопросы по входу через регион (ACCOUNT_KEY регионов, claim / reauth, билет и login CSRF, общий лимит IP) — #1095.
- Тик фона по регионам: сейчас один тик eu; у kz1 — свой cron контейнера (`docs/JOBS.md` §4).
- Изменение `region_defaults` и перевоз — только суперадминка (А5 / А6), в `/admin/regions` — только чтение.
