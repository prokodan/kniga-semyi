# Repository: запросы на обычном Postgres (Kysely)

Волна А3 (`docs/ARCH_PLAN.md` §2 п. 4, §3; `docs/adr/0001-portability-regions.md` §2.1). Цель — ходить в базу не через
supabase-js → PostgREST (HTTPS-круг и служебные операторы на каждый запрос), а через свой слой на обычном Postgres:
работать с управляемым Postgres региона kz1 и иметь транзакции вместо `rpc`. Каркас и пилот — чат А3в (10.12), issue #952.

## 1. Что есть

| Файл | Что |
| --- | --- |
| `lib/db/sql/index.ts` | вход (server-only): `sqlFor("<область>")` → `Db` или `null`, `withTx`, `json`, `now`; пул pg из `DATABASE_URL` — один на экземпляр функции |
| `lib/db/sql/core.ts` | `createDb`, `withTx`, `json()`, типы `Db` / `Tx` / `DbOrTx` (без окружения — для тестов) |
| `lib/db/sql/shared-reads.ts` | память одного показа страницы: одинаковый запрос на чтение идёт в базу один раз (§2 п. 10) |
| `lib/db/sql/config.ts` | настройки пула для serverless, режим пулера, TLS (§4) |
| `lib/db/sql/parsers.ts` | разбор значений, одинаковый в pg и PGlite (§3) |
| `lib/db/sql/areas.ts` | реестр переведённых областей и правило «какой путь» (§6) |
| `lib/db/sql/schema.ts` | **сгенерировано** — типы всех таблиц `public` из миграций (`npm run db:types`) |
| `lib/db/sql/codegen.ts`, `scripts/db-types.ts` | генерация типов: миграции → PGlite → `information_schema` → `schema.ts`, без доступа к базе |
| `lib/db/sql/testing/pglite.ts` | Kysely над PGlite с тем же `PostgresDialect`, что в проде; `migratedPglite()` |
| тесты | `sql.test.ts` (типы, транзакция, откат, вложенность, очередь, пул), `schema.test.ts` (schema.ts не устарел), `guard.test.ts` (правила §2), `pg.test.ts` (настоящий pg + Postgres, в CI пропускается) |
| пилот | `lib/db/bot/` — хранилище бота (`bot_users`, `bot_settings`): `sql.ts` (Kysely), `supabase.ts` (прежний путь, перенесён без изменений), `index.ts` (`botStore()`), `store.test.ts` (контракт на память и Kysely) |
| область `family` (А3б) | `lib/db/family/` — `types.ts`, `supabase.ts` (прежний `SupabaseFamilyStore`, без изменений), `sql.ts` (`SqlFamilyStore`, журнал доступа), `tokens-sql.ts` (ссылки семей), `index.ts` (`familyBackend()`); `lib/db/cache/` — кэш ИИ и очередь пересборки (`select.ts` выбирает путь лениво, без `server-only` для кода вне сервера); тесты `family.test.ts` |
| область `interview` (А3-4) | `lib/db/interview/` — `supabase.ts` (прежний `SupabaseInterviewRepo`, без изменений; плюс `familySource`), `sql.ts` (`SqlInterviewRepo`, `loadNameHintsSql`), `edited.ts` / `names.ts` (прежние `familyEditedIn`, `markFamilyEditedIn`, `loadNameHints` на supabase-js — старые пути `lib/interview/edited` и `names-db` остались реэкспортами для конвейера и решений), `index.ts` (`interviewRepo()`); интерфейс, память и чистые помощники — `lib/interview/repo.ts`; тесты `interview.test.ts` |
| область `book` (А3-5) | `lib/db/book/` — `types.ts` (`BookRepo`), `supabase.ts` (прежние запросы `lib/book`, `app/listen`, `components/draft/save.ts` без изменений, оформлены методами), `sql.ts` (`SqlBookRepo`), `refresh-sql.ts` (`SqlRefreshStore` — очередь `chapter_refresh` транзакциями вместо трёх `rpc`), `memory.ts` (двойник для теста), `texts.ts` (прежний `loadStoryTexts` на supabase-js для чужих областей), `index.ts` (`bookRepoOrNull()`, `bookRepoFor(db)`); тесты `book.test.ts` |
| область `api` (А3б) | `lib/db/api/<киоск, центр, архивы, checkout, языки, ручки>/{core,supabase,sql}.ts`, `index.ts` (`apiBackend()`, `kioskDbStore()` и др.); тесты `api.test.ts` |
| области А3-6 | `lib/db/{tree,entities,decisions,tale,voice}/` — `supabase.ts` (прежние запросы, перенесены без изменений), `sql.ts` (Kysely), `index.ts` (`treeRepo()`, `entityRepoDb()`, `decisionsDb()`, `taleDb()`, `voiceStoreDb()` / `voiceReads()`), `types.ts` у `decisions`, `tale`, `voice`; `sameInstantMs` в `lib/db/sql/core.ts`; тесты `<область>.test.ts` (контракт память ↔ Kysely) и `lib/db/sql/areas-a36.test.ts` (выбор адаптера) |
| область `admin` (А3-7) | `lib/db/admin/` — `types.ts` (порты `AdminLookupDb`, `AdminFamiliesDb`, `AdminChaptersDb`, `AdminAiDb`, `PinAttemptsDb`, `AdminVoiceDb`, `AdminDemoDb`, `AdminQualityDb`), `supabase.ts` / `ai-supabase.ts` / `quality-supabase.ts` / `reviews-supabase.ts` (прежние запросы `app/admin`, перенесены без изменений), `sql.ts` / `ai-sql.ts` / `quality-sql.ts` / `reviews-sql.ts` (Kysely), `index.ts` (`adminFamilies()`, `adminChapters()`, `adminAi()`, `pinAttempts()`, `adminVoice()`, `adminDemo()`, `adminQuality()`, `adminLookup()`, `reviewStoreOrNull()`, `checkStoreOrNull()`); тесты `admin.test.ts` (контракт память ↔ Kysely) и `lib/db/sql/areas-a37.test.ts` (выбор адаптера) |

Зависимости: `kysely` (построитель запросов с типами, без кодогенерации в рантайме, без своих зависимостей) и `pg`
(драйвер; Next 16 сам держит его внешним пакетом сервера). `@types/pg` — dev. `kysely-codegen` не берём: ему нужна живая
база, а у нас типы строятся из миграций в PGlite (`codegen.ts`, 100 строк).

## 2. Правила

1. **Драйвер и Kysely — только в `lib/db/**`.** Домен (`lib/book`, `lib/pipeline`, `app/**`) знает интерфейс хранилища
   (`BotStore`, `PipelineRepo`, …), а не Kysely. Сторож — `lib/db/sql/guard.test.ts`.
2. **Без сырого SQL в областях.** В `lib/db/<область>/sql.ts` — только построитель Kysely (`selectFrom`, `insertInto … onConflict`,
   `updateTable`, `deleteFrom`, `fn`, подзапросы). Нужен `sql\`…\`` (функция Postgres, оконная функция, `for update skip locked`) —
   помощник с именем в `lib/db/sql/` (как `json()`, `now()`) + тест. Сторож запрещает `sql` из `kysely` и `CompiledQuery.raw` вне `lib/db/sql/**`.
3. **Db — только через `sqlFor("<область>")`**, не `getSql()`: иначе путь не зависит от флага. Методы хранилища принимают
   `DbOrTx` — тогда их можно вызвать внутри чужой транзакции.
4. **Транзакции — `withTx(db, async (tx) => …)`.** Всё внутри — одно соединение; исключение → `rollback` и исключение
   дальше. Вложенный `withTx(tx, …)` работает во внешней транзакции. Внутри — только запросы к базе: без `fetch`, ИИ и
   хранилища файлов (транзакция держит соединение пулера). Новые `rpc` и SQL-функции не пишем — атомарность здесь (ADR 0001 §2.1).
5. **jsonb — только `json(v)`.** Тип колонки (`JsonParam`) не примет объект напрямую: pg отправил бы JS-массив как массив Postgres.
6. **Состояние сессии запрещено** (пулер в transaction mode, §4): `SET` без `LOCAL`, `LISTEN/NOTIFY`, advisory-блокировки
   сессии, временные таблицы, именованные prepared statements. `set local …` — только внутри `withTx`.
7. **Узкие select:** перечислять колонки (`select([...])`), не `selectAll()` на таблицах с содержимым семьи — перед
   шифрованием (А4) это обязательное условие (`docs/ARCH_PLAN.md` §2 п. 5).
8. **Миграция → `npm run db:types`** в том же PR (иначе падает `schema.test.ts`). Миграции по-прежнему только добавляют.
9. **Счётчик `.from` — только вниз** (`scripts/debt-baseline.json`): переведённая область уходит в `lib/db/<область>/`,
   после PR — `node scripts/debt-check.mjs --update`.
10. **Повторное чтение за один показ страницы — бесплатно** (`shared-reads.ts`): тот же `select` с теми же значениями в базу
    второй раз не идёт, каждый вызов получает свою копию. Поэтому не протаскивайте уже прочитанное через пять функций, а
    независимые чтения ставьте в `Promise.all`. Память живёт только внутри отрисовки страницы и не дольше 2 с; первая запись,
    транзакция, `sql\`…\`` или `for update` выключают её до конца показа. В ручках, действиях форм и заданиях её нет.

## 3. Типы значений и отличия от supabase-js

| Postgres | supabase-js (PostgREST) | `lib/db/sql` | Что делать при переводе |
| --- | --- | --- | --- |
| `int8` / `bigint` | число | число (вне `MAX_SAFE_INTEGER` — ошибка) | ничего |
| `timestamptz` | `"2026-12-10T01:05:00.123456+00:00"` | `"2026-12-10T01:05:00.123Z"` (UTC, мс) | сравнивать как время, не строки; `new Date()` читает оба |
| `date` | `"2026-12-10"` | `"2026-12-10"` | ничего |
| `numeric` | число | **строка** `"1.50"` | `Number(x)` там, где ждали число (деньги — осторожно) |
| `jsonb` | объект | объект | запись — `json(v)` |
| `text[]`, `uuid[]` | массив | массив | ничего |
| enum | строка | объединение строк в типах | ничего |
| нет строки | `maybeSingle` → `null` | `executeTakeFirst` → `undefined` | `?? null` |
| ошибка | `{ error }` | исключение | обернуть: `"<таблица>: <текст>"`, как раньше; текст без данных семьи |
| `upsert` | `on conflict (pk) do update` всех переданных колонок | `onConflict((oc) => oc.column(...).doUpdateSet({...}))` | перечислить те же колонки |
| `.select("a, b(c)")` (вложенные связи) | JOIN через PostgREST | явный `innerJoin` / `leftJoin` или второй запрос | проверить порядок и дубли |
| `count: "exact", head: true` | число | `select((eb) => eb.fn.countAll().as("n"))` | `Number(n)` не нужен — int8 уже число |

## 4. Пул и `DATABASE_URL` (Vercel)

Vercel — serverless (Fluid compute): экземпляр живёт минуты, обслуживает несколько запросов, экземпляров — десятки.
Поэтому `DATABASE_URL` указывает на **пулер Supabase (Supavisor) в transaction mode**, а пул на экземпляр маленький:
`max` 3 (`DATABASE_POOL_MAX`, 1…20), простой 5 с, соединение живёт ≤ 60 с, процесс не держится сокетами.

| Режим | Адрес | Где |
| --- | --- | --- |
| **transaction** | `…pooler.supabase.com:6543` | Vercel (Production и Preview). Соединение базы выдаётся на транзакцию — правило §2 п. 6 |
| session | `…pooler.supabase.com:5432` | долгие процессы: скрипты, воркер (А2б), контейнер (А2а) |
| прямое | `db.<ref>.supabase.co:5432` | только IPv6 — **с Vercel не работает** |

TLS: `sslmode` в строке игнорируется (в pg параметры строки перебивают настройки) — слой ставит TLS сам: шифрование
всегда (кроме `localhost` и `sslmode=disable`); проверка сертификата — если задан `DATABASE_CA_CERT` (PEM из Supabase:
Settings → Database → SSL Configuration), иначе без проверки цепочки. Строка подключения не печатается никогда; в логах
только `[sql] область bot: Kysely (transaction)` — раз на экземпляр.

**Данилу — Vercel Env (значения — из Supabase → Connect → «Transaction pooler»):**

| Переменная | Production | Preview |
| --- | --- | --- |
| `DATABASE_URL` | пулер **прод**-проекта, порт 6543, пользователь `postgres.<ref>` | пулер **staging**-проекта (`kniga-semyi-staging`), порт 6543 |
| `DATABASE_CA_CERT` | желательно (PEM целиком) | желательно |
| `DATABASE_POOL_MAX` | не задавать (3) | не задавать |

Пока пилот не включён в проде, `DATABASE_URL` в Production ни на что не влияет (флаг `repo_sql` там выключен) — его
можно задать заранее. Пароль — пароль базы проекта (Settings → Database), не service-ключ.

## 5. Шаблон перевода области (для следующих чатов)

Чат = одна область из §7. Поведение для семей не меняется; флаг — `repo_sql` (уже есть).

1. **Найти границу.** Интерфейс хранилища области (`FamilyStore`, `PipelineRepo`, …; ADR 0001 §1 — их 17) или, если его
   нет, вынести запросы страницы / ручки в функции `lib/db/<область>/…` с интерфейсом. `Memory*` остаётся для тестов.
2. **Перенести прежний адаптер** `Supabase*` в `lib/db/<область>/supabase.ts` **без изменений** (только импорты).
3. **Написать `lib/db/<область>/sql.ts`** — `Sql*` с тем же интерфейсом, конструктор `(db: DbOrTx)`; §3 — что проверить в
   каждом запросе; ошибки — `"<таблица>: …"`. Где был `rpc` ради атомарности — `withTx` (SQL-функцию не удалять: её зовёт
   прежний путь до выкатки).
4. **Выбор** — `lib/db/<область>/index.ts`: `sqlFor("<область>") ? new Sql…(db) : new Supabase…(getDb())`; вызывающий код
   берёт хранилище оттуда. Область — строкой в `SQL_AREAS` (`lib/db/sql/areas.ts`) с `prod: false`.
5. **Тесты:** один контрактный тест на `Memory*` и `Sql*` (PGlite, `migratedPglite()` + `pgliteDb()`), как `lib/db/bot/store.test.ts`;
   отдельно — транзакции области (откат на середине), выбор адаптера (Preview + `DATABASE_URL` → Sql; Production → Supabase).
6. **Счётчик:** `node scripts/debt-check.mjs --update`, закоммитить `scripts/debt-baseline.json` (только вниз).
7. **PR:** «[код] Repository: <область> на Kysely», `Флаг: repo_sql`; e2e и e2e-prod идут прежним путём (в CI нет
   `DATABASE_URL`), путь SQL проверяют тесты PGlite и staging. В «📝 Заметки» — что проверить на staging руками.
8. **Staging:** превью PR с `DATABASE_URL` (Preview) и `FLAGS_ON=*` → область на Kysely; пройти её экраны, в логах Vercel —
   `[sql] область <имя>: Kysely`.
9. **В прод — отдельным PR** «repo_sql: <область> в проде» (`prod: true`) после проверки на staging; откат — revert этого PR.
10. **Через неделю в проде** без ошибок — PR «убрать supabase-путь <область>»: удалить `supabase.ts` и ветку выбора.

## 6. Флаг `repo_sql` и выкатка

Путь области (`chooseSqlPath`): нет `DATABASE_URL` → supabase-js всегда; есть → Kysely, если у области `prod: true` **или**
включён флаг `repo_sql`. Флаг в Production выключен; на Preview / staging (`FLAGS_ON=*`), локально и в CI — включён.
В `FLAGS_ON` Production `repo_sql` **не ставить**: он разом включил бы все области «за флагом», в том числе непроверенные.
Флаг убирается, когда у всех областей `prod: true` и `supabase.ts` удалены; тогда же — `@supabase/supabase-js` остаётся
только для Storage (до ObjectStore, А3а) и уходит из `package.json` последним.

## 7. План областей

`.from` — вызовы вне `lib/db` на 10.12 (`scripts/debt-check.mjs`), плюс 39 вызовов внутри `lib/db` (`access` 14,
`token-service` 9, `ai-cache` 7, `photos` 4, `access-log` 2, `token-core` 2, `refresh-queue` 1). Часы — агент вместе с CI
(оценки `docs/ARCH_PLAN.md` §3, уточнены по счёту). Очередь — ADR 0001 §2.6: содержимое семьи первым (без него нет шифрования А4).

| № | Область | `.from` | rpc | Часы | Модель | Заметки |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | ✅ пилот: хранилище бота `lib/db/bot` | 7 → 0 | — | — | Opus | А3в; в прод — PR `prod: true` после staging |
| 1 | ✅ А3б: `lib/db/*` (access, tokens, ai-cache, access-log, refresh-queue; `photos` — порт хранилища А3а) | 39 → 0 (в lib/db) | — | 5 | Sonnet | область `family`, `prod: false`; вход семьи; `refresh-queue` — захват через `for update skip locked` (помощник в `lib/db/sql`) |
| 2 | ✅ А3б: ручки семьи `app/api/*` (kiosk 19, center 14, families 5, checkout 3, voice 3, stories 2, ai 1, chapter-status 1) | 48 → 0 | — | 6 | Sonnet | область `api`, `prod: false`; `health` (3) — в № 9 |
| 3 | ✅ А3-3: `lib/pipeline` (repo 21, kick 6, heal 1, book-langs 1) | 29 → 0 | — | 5 | Sonnet | область `pipeline`, `prod: false`; `lib/db/pipeline` — `PipelineRepo` (шаги) и `PipelineOps` (kick / heal / языки книги); очередь `jobs` (А2б) не затронута — тик зовёт тот же `runKick` |
| 4 | ✅ А3-4: `lib/interview` (repo, names-db, edited, index) | 32 → 0 | — | 5 | Sonnet | область `interview`, `prod: false`; `sessions.state` — только `json()`; `stories.duration_sec` → `Number()`; NULL в nullable jsonb — настоящий NULL |
| 5 | ✅ А3-5: `lib/book` 48 (job 18, build 8, refresh 6, chapters-db 5, chapter 4, complete-db 2, profile-db 2, texts 1, view 2) + `components/draft` 1 + `app/listen` 1 | 50 → 0 | 3 → `withTx` | 6 + 6 | Opus | область `book`, `prod: false`; `chapter_refresh_mark / _claim / _finish` — транзакции на пути Kysely (rpc остаются на supabase-пути); хаб книги (до 11 последовательных запросов) — не трогали, отдельная задача |
| 6 | ✅ А3-6: `lib/voice` 21, `lib/tale` 17, `lib/tree` 11, `lib/decisions` 11, `lib/entities` 6 (прочие `lib/*` 6 — `consent` 2, `spelling` 2, `welcome` 1, `stage` 1 — остались) | 66 → 0 | — | 8 | Sonnet | пять областей, `prod: false`; порты `TreeRepo`, `EntityRepo`, `DecisionsDb`, `TaleDb`, `VoiceStore` / `VoiceReads`; шесть вызовов «прочих» — отдельным маленьким чатом |
| 7 | ✅ А3-7: `app/admin` — `quality` 25 (checks 18, changes 5, now-actions 2), `ai` 19 (вкл. лимит PIN 4), `chapters` 13, `reviews` 10, `families` 8, `page` 6, `voice` 4, `tales` 1 (блоки S2d — уже через `cabinet`) | 86 → 0 | — | 7 | Sonnet | область `admin`, `prod: false`; десять селекторов портов; ловушки: `numeric` (расход, бюджеты) → `Number()`; `ai_routes.providers`, `book_chapters.review`, `focus_terms`, ratings / terms — `json()`, «нет» — SQL NULL; пустые `in ()` / `set`; время PIN — мс; `access_token` не читается на пути Kysely; ссылка носителя и её тексты — одной транзакцией |
| 8 | ✅ А3-8: `lib/quality` (repo 17, digest-repo 20), `lib/bot` ops (ops 8 + `rpc` 3: `bot_digest_stats`, `bot_limits`, `cron_kick_status`), `lib/ai` (store 7) | 52 → 0 (+ rpc 3 → 0) | 6 | Sonnet | области `quality`, `botops`, `ai` (все `prod: false`); `rpc` — помощник `lib/db/sql/fn.ts` (`select public.<fn>()`, закрытый список имён); `lib/analytics` (метрики продукта, `rpc`) и `lib/db/jobs` в ops остались на supabase-js — № 9 |
| 9 | ✅ А3-9: `scripts` 36 (seed-demo 15, voice-promote 7, quality-* 12, audio-transcode 2), `app/api/health` 3, `lib/analytics` (`rpc` 3), хвосты `lib/*` 6 (consent 2, spelling 2, welcome 1, stage 1), `jobStats` (`lib/db/jobs` в ops) | 45 → 0 (+ rpc 3 → 0) | 3 → 0 | 5 | Sonnet | области `analytics`, `tails` (`prod: false`); `jobStats` — метод `OpsData` (область `botops`); скрипты — supabase-js в `lib/db/scripts/*` и `lib/db/quality/ci-supabase.ts` (клиент по секретам workflow, не `DATABASE_URL`); `/api/health`: проверка самого supabase-js — `lib/db/ping.ts`; скрипты с содержимым семей — в воркер региона (А2) |
| | **итого (после А3-9: **0** в `.from`, `rpc` 0; А3-5…А3-8 — 45; А3-5, А3-6 и А3-8 — 131; А3-5 и А3-8 — 197; А3-8 — 247; А3-3 и А3-4 — 299; А3б — 360, до — 408)** | **0** | 0 | **≈ 23 ч** | | |

Каждая строка — по шаблону §5; `prod: true` — отдельным маленьким PR после staging.

**В проде (В1, 11.12):** `bot`, `botops`, `analytics`, `tails`, `quality`, `ai`, `admin` — `prod: true` (служебные; staging проверен Данилом). Откат области — `prod: false` в `lib/db/sql/areas.ts`.

**В проде (В2, после «staging ок»):** области с данными семей — `family`, `api`, `interview`, `pipeline`, `payments`, `book`, `tree`, `entities`, `decisions`, `tale`, `voice` — `prod: true` одним PR (так их и проверяли на staging: `FLAGS_ON=*` включает все разом; половинчатого состояния staging не видел). Теперь у **всех** областей `prod: true`; сторож `lib/db/sql/sql.test.ts` падает на `prod: false` у области, которой нет в списке исключений `NOT_IN_PROD` (новая область начинает с `prod: false` — вписать туда с причиной). Флаг `repo_sql` в Production больше ничего не включает; убрать его — после PR «убрать supabase-путь» у всех областей (§6). Сторож `lib/db/sql/guard.test.ts` проверяет сырой SQL на состояние сессии (§2 п. 6): `asRole` снимал роль `reset role` (SET уровня сессии) — теперь `set local role none`.

## 8. Ограничения и что проверить

- PGlite — одно соединение: параллельные транзакции в тестах идут по очереди; видимость между соединениями проверяет
  `pg.test.ts` на настоящем Postgres (`SQL_TEST_DATABASE_URL`, прогнан локально на PostgreSQL 16 в А3в).
- Supavisor в transaction mode проверен только по документации — **проверить на staging** (пилот: `/api/cron/pulse` и
  тревога раскрытия читают `bot_settings`).
- `numeric` → строка: при переводе областей с деньгами (`ai_usage`, `ai_providers`, `demo_orders`) — явное `Number()`.
- Регион kz1 (А2в): там свой пулер (PgBouncer / Odyssey) в transaction mode — те же правила §2 п. 6.

**Сделано А3б (10.12):** строки 1–2 — `.from` вне `lib/db` 408 → 360. В областях `family` и `api` осталось на supabase-js: `loadStoryTexts` и `loadFastView` (`lib/book`, № 5), `tokenService(db)` для `lib/pipeline` и `lib/interview` (№ 3, 4), `tokenHealth` (`/api/health`, № 9), вызовы `lib/ai` с клиентом (№ 8). Включение в Production — отдельные PR `prod: true` для `family` и `api` после staging.

**Сделано А3-4 (10.12):** строка 4 — `.from` вне `lib/db` 360 → 328 (−32). Область `interview`: `sessions` (в том числе `state` jsonb), основные рассказы и их уточнения, карточка рассказчика, подтверждённые имена и словарь для подсказок, пробелы глав (`book_chapters`, чтение), оплата книги (`demo_orders`), контекст флага семьи (`labs` / `source`). Ловушки, найденные при переводе (в тестах `lib/db/interview/interview.test.ts`): (1) **граница «после последней записи»** — pg отдаёт время с миллисекундами, в базе микросекунды; сравнение с усечённой строкой пустило бы сессию, начатую раньше записи, — сравнение сделано подзапросом по самой записи; (2) **`null` в nullable jsonb** (`deferred_followup`, `touched`) — настоящий NULL, а `json(null)` дал бы jsonb `'null'`; (3) **`undefined` в патче истории** supabase-js выбрасывал из тела запроса — на Kysely выбрасываем сами, иначе пустой `set`; (4) `stories.duration_sec` numeric → `Number()`; (5) порядок `earlierEvents` в базе — от новых к старым, в памяти — от старых (интервью использует как множество). На supabase-js осталось: `tokenService(db)` для `lib/pipeline` (№ 3 — `loadNameHints` и `familyEditedIn` зовёт конвейер, их прежние пути не менялись), `markFamilyEditedIn` (`app/api/stories/[id]/edit`, `lib/decisions`) и `familyEditedIn` (`components/chapter`) — они берут клиент supabase-js у вызывающего. Включение в Production — отдельный PR `prod: true` после staging.

**Сделано А3-3 (10.12):** строка 3 — `.from` вне `lib/db` 360 → 331 (−29). Область `pipeline` (`prod: false`): `lib/db/pipeline/{types,supabase,sql,memory,index}.ts`. `SupabasePipelineRepo` перенесён из `lib/pipeline/repo.ts` без изменений; запросы `kick.ts`, `heal.ts`, `book-langs.ts` вынесены в интерфейс `PipelineOps` (`SupabasePipelineOps` — прежние запросы, `SqlPipelineOps` — Kysely). В `lib/pipeline` доступа к базе нет: `repo.ts` — интерфейс и `MemoryPipelineRepo`. На Kysely-пути `PipelineRepo` не зовёт чужие помощники на supabase-js: `loadStoryTexts`, `familyEditedIn`, `tokenService(db)` и `loadNameHints` заменены запросами в `sql.ts` (имена — тест сравнивает с прежним `loadNameHints`); при переводе `lib/interview` (А3-4) `nameHints` / `familyEdited` стоит свести к одному месту. Шаги конвейера, промпты и порядок статусов не менялись. Включение в Production — отдельный PR `prod: true` после staging (в логах Vercel «область pipeline: Kysely»).

**Сделано А3-8 (10.12):** строка 8 — `.from` вне `lib/db` 299 → 247 (−52), `rpc` 6 → 3 (−3). Три области (`prod: false`): **`quality`** (`lib/db/quality`: банк проверок — `quality_personas / texts / runs / items`; разбор отзывов — `quality_findings / digests / digest_items / proposals`, чтение `review_*` и `ai_usage`), **`botops`** (`lib/db/bot/ops-*`: данные бота для /status, сводки и тревог — `ai_usage`, `families`, `stories`, `chapter_refresh`, функции `bot_digest_stats` / `bot_limits` / `cron_kick_status`), **`ai`** (`lib/db/ai`: хранилище роутера — `ai_routes`, `ai_providers`, `ai_usage`, кэш `ai_cache`). Прежние `Supabase*` перенесены без изменений в запросах (`bank-supabase.ts`, `digest-supabase.ts`, `lib/db/ai/supabase.ts`, `ops-supabase.ts`); в `lib/quality`, `lib/ai`, `lib/bot` остались интерфейсы, `Memory*` и логика. `lib/bot/ops-data.ts` — граница `OpsData` для ops. Выбор: `qualityRepoOrNull()` / `digestRepoOrNull()` (`lib/db/quality`), `aiStoreFor()` (`lib/db/ai`, зовёт `lib/ai/index.ts` — общий файл Z6, правка в две строки), `botOpsData()` (`lib/db/bot`). `rpc` на Kysely — `lib/db/sql/fn.ts` (`callJsonFunction`: закрытый список имён, нет функции = код 42883 вместо PGRST202). Ловушки (в тестах `lib/db/quality/quality.test.ts`, `lib/db/ai/ai.test.ts`, `lib/db/bot/ops.test.ts`): (1) **`supabase.ts` без `server-only`** — его читают `scripts/quality-run.ts` и `quality-propose.ts` с клиентом staging; в скриптах сменился только путь импорта; (2) **суммы расхода** на supabase-js-пути обрезались пределом PostgREST (1000 строк на запрос) — на Kysely `sum()` в базе (бюджет, `spend`, `spendSince`), поэтому при расходе > 1000 строк за период число на новом пути точнее; (3) **запасной путь до migrate** (#477: нет колонки `decision` / статуса `accepted` / компонента `bank`) — на Kysely по коду 42703 / 23514 (у PostgREST ещё PGRST204), тест убирает колонку в PGlite; (4) jsonb (`evidence`, `fix`, `decision`, `proposed`, `focus_terms`, `prompt_versions`, `models`) — только `json()`, `decision: null` — настоящий NULL; пустой патч и пустой `in ()` — не запрос; (5) `numeric` (`cost_usd`, бюджеты) → `Number()`; (6) `recordUsage` повторяет вставку без `family_id` / `env` по тексту ошибки базы (колонки ещё нет или семьи уже нет) — как раньше; (7) `getRoute` / `getProviderSettings` глотают ошибку чтения и отдают значения по умолчанию — как у supabase-js; (8) `addRun` — два запроса без транзакции, как раньше (упавшие строки не откатывают прогон). На supabase-js осталось: `fetchMetrics` / `fetchUnitBooks` (`lib/analytics`, № 9) и `jobStats` (`lib/db/jobs`) внутри ops; скрипты (`quality-run`, `quality-propose`) — № 9. Включение в Production — отдельные PR `prod: true` по областям после staging.

**Сделано А3-5 (10.12):** строка 5 — `.from` вне `lib/db` −50 (после А3-8: 247 → 197). Область `book` (`prod: false`): `lib/db/book/{types,supabase,sql,refresh-sql,memory,texts,index}.ts`. Доступ к данным `lib/book` (сборщик глав, очередь пересборки, глава и страница голоса, книга и PDF, веха, анкета, модуль центра / киоска), `app/listen/[storyId]/langs.ts` и `components/draft/save.ts` — через `BookRepo`; логика книги, сборщика, PDF и вехи не менялась. Код, которому клиент передают (сборщик `runChapterUnit(db, …)`, `dueChapters(db)`, очередь `sqlRefreshStore(db)`, `countClosed(db, …)`), берёт хранилище через `bookRepoFor(db)`: на пути SQL — Kysely, иначе тот же клиент; клиент остаётся для аудио (порт хранилища). Счётчик `.rpc` вне `lib/db` этим чатом не менялся: три `rpc` очереди уже жили в `lib/db/chapter-refresh.ts` (А2б); на пути Kysely их заменили транзакции (`SqlRefreshStore`), прежний путь их по-прежнему зовёт. **Удалить миграцией позже** (после `book` `prod: true`, недели в проде и PR «убрать supabase-путь book», шаг 10 §5): `public.chapter_refresh_mark(uuid, uuid, text, text, integer, integer, timestamptz)`, `public.chapter_refresh_claim(uuid, uuid, text, uuid, integer, integer, timestamptz)`, `public.chapter_refresh_finish(uuid, uuid, text, uuid, timestamptz)` — их больше никто не зовёт; вместе с ними — `lib/db/chapter-refresh.ts` и тест `lib/book/assemble/refresh-sql.test.ts`. Новые помощники `lib/db/sql/core.ts`: `xactLock(tx, key)` — замок до конца транзакции с тем же ключом, что у `chapter_refresh_claim` (старый и новый путь во время выкатки не захватят раздел разом), и `requestHeaders(tx, h)` — `set_config('request.headers', …, true)` для триггера `story_texts.origin` (правка семьи, #246; у supabase-js это делал заголовок PostgREST `x-text-origin`). Ловушки (у каждой тест в `lib/db/book/book.test.ts`): (1) **origin правки** — без `requestHeaders` в той же транзакции зеркало записало бы `ai`, отметка «поправлено семьёй» (#149, #246) пропала бы; (2) **upsert главы** — PostgREST обновляет только переданные колонки: на Kysely `doUpdateSet` ровно тех же, `undefined` выбрасывается, `null` в jsonb (`review`, `captions`…) — SQL NULL; запись того же `source_hash` (#964 `markChecked`) двигает `updated_at` триггером `set_updated_at` — проверено; (3) `stories.duration_sec` numeric → `Number()` (голос главы, align); (4) пустой `in ()` — без запроса (`readyStoriesIn`, `touchedStories`, `familiesLangs`, `deleteChapters`…); (5) время «…123Z» вместо «…123456+00:00»: `dueChapterStamps` сравнивает время строками — на Kysely-пути формат один с `toISOString()`, а ключ идемпотентности таймера (`since`, «отпечаток» `chapterState`) при переключении пути один раз меняется — одна лишняя проверка раздела, сборка по тому же хэшу — «делать нечего»; (6) `select("*")` у семьи — явные колонки без `access_token`. Включение в Production — отдельный PR `prod: true` после staging.
**Сделано А3-6 (10.12):** строка 6 — `.from` вне `lib/db` 197 → 131 (−66; на main после А3-5 было 197). Пять областей (`tree`, `entities`, `decisions`, `tale`, `voice`), все `prod: false`; логика озвучки, сказок, древа, словаря имён и «Решений» не менялась — только доступ к данным (интерфейс вместо клиента supabase-js). Ловушки (в тестах областей): (1) **замок сказки по `extras.updated_at`** — pg отдаёт миллисекунды, в базе микросекунды, равенство с прочитанной строкой не сработало бы никогда; сравнение — `sameInstantMs` (разница < 1 мс); (2) **`claimClip` озвучки** — один атомарный `insert … on conflict (hash) do update … where status = 'failed' or (pending и устарел)` вместо двух запросов; (3) **NULL в nullable jsonb** (`voice_clips.audio`, `book_chapters.review`) — настоящий NULL, не `json(null)`; (4) нет столбца `stages` до миграции — по коду pg `42703`; (5) пустой `set` и пустой `in ()` — защита до запроса; (6) numeric: `stories.duration_sec`, `ai_usage.cost_usd` → `Number()`; (7) на пути Kysely `entities.update` по несуществующей строке даёт `EntityError("not_found")` (как память; на supabase-js была общая ошибка); (8) `loadStoryTexts` берёт клиент supabase-js, поэтому у `entities`, `tale` и `pipeline` свой одинаковый запрос `story_texts` — свести при следующем чате; (9) `writingTales2(db)` сохранила сигнатуру, но аргумент игнорирует (вызовы в `cron/kick` и `jobs/registry` не менялись); (10) `parentEntityId` в `lib/decisions` теперь принимает `DecisionsDb`; (11) `tree` и `tale` не читают согласия, транскрипт и аудио — явные списки столбцов. Остались на supabase-js: `lib/consent/store.ts` (2), `lib/spelling/store.ts` (2), `lib/welcome/server.ts` (1), `lib/stage.ts` (1) — по плану в № 6, но вне пяти областей. Включение в Production — отдельные PR `prod: true` после staging.

**Сделано А3-7 (10.12):** строка 7 — `.from` вне `lib/db` 131 → 45 (−86). Область `admin` (`prod: false`): десять портов для `app/admin/**` и `app/api/admin/**`; логика админки (сборка строк, подписи без имён семей, лимит PIN, разбор маршрутов ИИ, «Собрать сейчас») не менялась — только доступ к данным. Порты других областей не дублировались: блоки S2d (заявки из кабинета, удаление по обращению, журнал доступа) уже на `cabinet`; ссылки на главы — на `book`; здесь — то, чего не было (общие списки админки, `ai_routes` / `ai_providers`, `pin_attempts`, банк качества, ссылки носителей). Ловушки (в тестах `admin.test.ts`): (1) **`numeric`** (`ai_usage.cost_usd`, бюджеты провайдеров) → `Number()`; (2) **jsonb** (`providers` маршрута, `ratings`, `terms`, `criteria`, `focus_terms`, `review`) — только `json()`, а «нет» — настоящий NULL (`book_chapters.review is null` продолжает работать); (3) **пустые `in ()` и пустой `set`** (патч провайдера / маршрута / предложения) — до запроса; (4) **время**: `pin_attempts.created_at` приходит «…123Z», вызывающий получает мс через `Date.parse`; (5) **`access_token`** на пути Kysely не читается (явный список колонок `families`); (6) колонки `ai_usage.env` / `family_id` до migrate — проба `select <col> limit 1` (`42703`), как раньше ошибка PostgREST; (7) `releaseFindings` трогает только находки этого предложения (`proposal_id = …`). Отличия путей (поведение для человека то же): на Kysely списки читаются одним запросом (до 50 000 строк) вместо страниц по 1000; ссылка носителя и её тексты создаются **одной транзакцией** (на supabase-js — «создать, при сбое текстов удалить ссылку»); ошибки записи демо-аудио по-прежнему только в лог. Остались на supabase-js вне порта: Storage (`getObjectStore(db)` в `app/admin/page.tsx`), `app/admin/regions` (через `lib/db/regions`). Не сведены (хвост): `AdminQualityDb.proposals` и `DigestRepo` / `QualityRepo` (`lib/db/quality`) — частично дублируют запросы (у `DigestRepo` нет фильтра `statuses`, `reject_reason`, `proposal(id)`). Включение в Production — отдельный PR `prod: true` после staging.

**Сделано А3-9 (10.12):** строка 9 — `.from` вне `lib/db` 45 → **0** (−45; на main после А3-7 было 45), `rpc` 3 → 0. Две новые области (`prod: false`): **`analytics`** (`lib/db/analytics/{supabase,sql,index}.ts`, порт `AnalyticsRepo` — `lib/analytics/repo.ts`): метрики продукта `bot_product_metrics`, стоимость книг `bot_unit_costs` и событие `product_track`; на Kysely `rpc` — `select public.<fn>(…)` через `lib/db/sql/fn.ts` (`callWindowFunction`, `callProductTrack`; закрытый список, значения параметрами); приведение ответа (`normalizeMetrics`, `normalizeUnitBooks`) осталось в `lib/analytics/metrics.ts`; **`tails`** (`lib/db/tails/{types,supabase,sql,index}.ts`): согласия семьи `family_consents` (`ConsentStore`), правки написания `family_spellings` (`SpellingDb`), отметки приветствия `families.welcome_*` (`WelcomeDb.markOnce`), поиск истории для режима сцены (`StageDb`); память без базы и тексты ошибок остались в `lib/consent`, `lib/spelling`, `lib/welcome`, `lib/stage`. `jobStats` (очередь `jobs` для `/status` бота и `/api/cron/pulse`) — метод границы `OpsData` (область `botops`): supabase-js — прежний `lib/db/jobs.ts`, Kysely — агрегаты `filterWhere` (тест сверяет с `sqlJobStore.stats`); `createOps` берёт `opts.analytics` и `opts.data`, `lib/bot/index.ts` передаёт `analyticsRepo()` и `botOpsData()`. `/api/health`: строки `ai_routes` / `ai_providers` для отпечатка — `lib/db/ai/config-rows.ts` (область `ai`), проверка самого supabase-js (`select` из `families`) — `lib/db/ping.ts` (осталась на supabase-js: она и проверяет PostgREST и права). **Скрипты** (`seed-demo`, `voice-promote`, `audio-transcode`, `quality-eval-result`, `quality-pr-closed`, `quality-propose`) без `server-only`: запросы переехали в `lib/db/scripts/{seed-demo,audio,voice-promote}.ts` и `lib/db/quality/ci-supabase.ts` на supabase-js — клиент они строят сами по секретам workflow (staging / прод, два проекта у `voice-promote`), а не по `DATABASE_URL` приложения, поэтому путь Kysely к ним не применим; они уйдут вместе с переносом скриптов в воркер региона (А2). **Дубль `story_texts` на Kysely** (entities, tale, pipeline и копия в book) сведён в `lib/db/sql/story-texts.ts` (`loadStoryTextsSql`: пусто — без запроса, части по 200, ошибка — пусто, как `loadStoryTexts`). **#1002:** `SqlPipelineRepo.nameHints` / `familyEdited` зовут `loadNameHintsSql` и новую `familyEditedSql` из `lib/db/interview/sql.ts` (раньше повторяли запросы). Логика не менялась. **`.from` вне `lib/db` = 0, `rpc` = 0, `storage` = 0** (остался `cron` 5 — миграции `pg_cron`, А2б, после `jobs_v2` в проде). Остаётся в `lib/db`: `supabase.ts` всех областей (удаляются через неделю после `prod: true`, шаг 10 §5) и supabase-js скриптов (`lib/db/scripts/*`, `lib/db/quality/ci-supabase.ts`) — уйдут с переносом в воркер региона (А2). Включение в Production — отдельные PR `prod: true` после staging.

**Сделано Т5 (10.12, хвосты А3-7 и мелочи):** #1025 — запросы предложений правок quality живут только в `DigestRepo` (`lib/quality/digest-repo.ts`): `proposals({ pair, statuses, limit })` (пустой `statuses` = без фильтра), `proposal(id)`, `releaseFindings(ids, proposalId, patch)` (трогает только находки, ещё привязанные к этому предложению; части по 100 id), `reject_reason` в `updateProposal`; в памяти, на Kysely и на supabase-js одинаково (контракт — `lib/db/quality/quality.test.ts`). `AdminQualityDb` потерял `proposals` / `proposal` / `patchProposal` / `findingBriefs` / `releaseFindings` и тип `FindingBrief`; `app/admin/quality/changes/_lib/store.ts` читает `digestRepoOrNull()` и сводки находок берёт из `findings({ ids })` пачками по 100. #1026 — `app/admin/page.tsx` берёт хранилище через `objectStoreOrNull()` (`lib/db/storage/server`), клиента supabase-js в странице нет. #1031 — «прошлые ответы» интервью (`earlierAnswers`, `earlierStories`, `earlierEvents`) сортируются по `created_at`, затем по `id` (оба адаптера): одинаковое время записи больше не меняет, какие ответы попали в контекст. Контракты не менялись, миграций нет.
