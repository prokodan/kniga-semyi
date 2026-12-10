# Регионы данных: реестр, регион по умолчанию, рубильник (А2г, флаг `regions_v1`)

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

Вызовы по коду пока зовут `getDb()` напрямую — это и есть «пока всегда eu». Перевод ручек семьи на `getDbFor(family.data_region)`
идёт вместе с областями А3 (`docs/REPOSITORY.md`): та же точка, где область переходит на порт. Новый код, который знает
семью, берёт адаптер через `*For(family.data_region)`.

## 2. Какие таблицы глобальные, какие региональные

Глобальная часть — без ПД, одна копия (сейчас — стек eu), в регионах — копия только для чтения (ADR 0001 §3.1, §3.3).
Региональная — по одному набору на регион, та же схема (миграции одни, workflow `migrate` с целью «регион»).

| Часть | Таблицы сейчас | Будут |
| --- | --- | --- |
| **Глобальная** (без ПД) | `region_defaults`; `quality_*` (банк вымышленных личностей и прогоны — реальных семей нет); `bot_users`, `bot_settings` (пульт команды, обезличен) | `family_index (family_id → region, epoch, state)` — индекс «семья → регион», истина о том, где семья; `token_index (token_hash → family_id)`; `login_index (HMAC(логин) → region)` — индекс аккаунтов; каталог тарифов и цен (сейчас — в коде `lib/payments`); `family_moves`, `family_move_events` (А6); учётные записи сотрудников (А5) |
| **Конфиг региона** (без ПД, своя копия у каждого региона) | `ai_routes`, `ai_providers` (у ru1 свои провайдеры, §5 ADR), `app_settings`, `voice_library`, `voice_settings`, `pin_attempts`, `jobs` (очередь и тик — свои у региона; в payload — id семей), `prices` и `org_prices` (прайс и цены центров, S1а — у региона своя валюта и центры) | бюджеты ИИ региона |
| **Региональная** (данные семей, ПД) | `families`, `storytellers`, `sessions`, `stories`, `story_texts`, `family_entities`, `family_relations`, `family_decisions`, `family_spellings`, `family_consents`, `family_tokens`, `family_word_voice`, `book_chapters`, `book_lang_consents`, `books`, `chapter_refresh`, `extras`, `demo_orders`, `orders`, `payment_events`, `entitlements` (S1а), `tale_access`, `ai_cache`, `ai_usage`, `access_log`, `product_events`, `voice_clips`, `voice_events`, `review_links`, `review_items`, `review_feedback`, `kiosk_volunteers` + все бакеты хранилища | аккаунты (почта = ПД), организации, заказы и оплаты (SaaS v3) |

**Аккаунты.** В промпте А2г аккаунты названы глобальными; по ADR 0001 §3.1 глобальным будет только **индекс** аккаунтов
`login_index` (HMAC логина → регион), а сама учётная запись с почтой — в регионе (почта — ПД; для ru1 первичный сбор
в РФ требует 152-ФЗ). Так и записано выше. Если нужно иначе — это правка ADR, вопрос Данилу (заметка в PR).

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
   - `KZ1_CRON_SECRET`, `KZ1_APP_ORIGIN` (`https://kz.<домен>`);
   - в самом контейнере kz1 — ещё `DATA_REGION=kz1` и те же значения без префикса (там kz1 — «свой» регион).
4. **Реестр:** PR «kz1 → active» — `status: "active"` в `lib/regions/registry.ts`. До этого регион нельзя выбрать даже
   строкой в `region_defaults` (правило «planned → eu»).
5. **Проверка:** `/api/health` → `regions.registry` — у kz1 `status: active`, `configured: true`; превью с
   `FLAGS_ON=regions_v1` и тестовой семьёй, у которой `data_region = 'kz1'` (только staging): запись, глава, файлы — в базе и бакетах kz1.
6. **Новые семьи KZ → kz1:** `update region_defaults set region_id = 'kz1', updated_at = now() where country = 'KZ'` —
   до суперадминки (А5) SQL-ом через workflow с подтверждением; после — кнопкой.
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

## 5. Не сделано / потом

- `family_index`, `token_index`, перенаправление глобального хоста по региону (307 / 308) — А2г-2 / А6.
- Перевод вызовов `getDb()` в ручках семьи на `getDbFor(family.data_region)` — вместе с областями А3.
- Тик фона по регионам: сейчас один тик eu; у kz1 — свой cron контейнера (`docs/JOBS.md` §4).
- Изменение `region_defaults` и перевоз — только суперадминка (А5 / А6), в `/admin/regions` — только чтение.
