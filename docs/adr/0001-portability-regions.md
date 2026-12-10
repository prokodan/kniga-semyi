# ADR 0001 — Переносимость и регионы

- **Статус:** предложено (чат 3A, 09.12.2026). Принимается слиянием PR и ответами Данила на «Решения» в `docs/ARCH_PLAN.md` §7.
- **Связано:** ADR 0002 (шифрование и ключи), ADR 0003 (арендаторы, роли, break-glass), `docs/DECISIONS.md` 07.12 (принцип приватности №1, регион семьи).
- **Замер:** коммит `e42d53f` (main, 07.12.2026). Счёт — регулярными выражениями по `*.ts, *.tsx, *.mjs, *.js` без `node_modules`, `docs`, `fixtures`; тесты (`*.test.*`, `*.spec.*`, `e2e/`) считаются отдельно. Волна 2C удаляет код v1 / v2 — числа уменьшатся, пересчитать перед каждой волной.

## 1. Контекст: к чему привязан код

| Привязка | Сколько | Где |
| --- | --- | --- |
| Запросы supabase-js `.from("таблица")` | **458** в коде + 97 в тестах; 42 таблицы из 43 | по областям — §2.6 |
| Вызовы Storage `.storage.from(…)` | **51** (+1 в тестах); из них подписанные ссылки — 14 в 9 файлах | scripts 15, `lib/tale` 9, `lib/book` 7, `lib/db` 6, `app/admin` 4, `app/api` 4, `lib/voice` 4, `lib/pipeline` 2 |
| `.rpc(…)` | **10** вызовов, 9 функций | `lib/book` 3 (`chapter_refresh_mark / _claim / _finish`), `lib/bot` 3, `lib/analytics` 3, `app/api/health` 1 |
| SQL-функции и триггеры в миграциях | 15 функций; 3 триггера с логикой над содержимым (`stories_mirror_texts`, `stories_stale_translations`, `stories_clear_addition_pending`) | `supabase/migrations/*` (72 файла) |
| pg_cron | **5** заданий: `kick-stuck` (*/5 мин), `quality-digest` (раз в час), `bot-digest` (сутки), `bot-weekly` (неделя), `cron-history-cleanup` (сутки); 4 из них — pg_net → HTTP, секреты в Supabase Vault | миграции `20261125200000`, `20261127090000`, `20261128230000`, `20261207140000`; ручки `app/api/cron/*` (8) |
| Клиент базы | `getDb()` / `getDbOrNull()` — 142 вызова в 74 файлах; тип `SupabaseClient` — в 32 файлах; `createClient` — в 10 файлах (`lib/db/index.ts`, `lib/bot/ops.ts`, 8 скриптов) | |
| Vercel | регион `fra1`, `maxDuration` — 30 объявлений, `after()` — 41 вызов (20 файлов), геозаголовок `x-vercel-ip-country` — 1 место (`app/(family)/start/page.tsx`), `VERCEL_*` — `lib/env.ts`, `app/api/health`, `lib/demo`; превью PR = staging | `vercel.json`, `scripts/vercel-ignore.mjs` |
| GitHub Actions с service-ключом базы | **19** из 30 workflows; `audio-transcode` качает аудио семей на раннер GitHub (ffmpeg) | `.github/workflows/*` |
| Порты уже есть | `lib/ai` (роутер, 4 провайдера), `lib/payments` (`PaymentPort`) | |

Что помогает: **17 интерфейсов хранилищ уже существуют парами `Supabase* / Memory*`** (`FamilyStore`, `PipelineRepo`, `InterviewRepo`, `TreeRepo`, `EntityRepo`, `VoiceStore`, `AiStore`, `QualityRepo`, `DigestRepo`, `BotStore`, `ConsentStore`, `KioskStore`, `CenterSource`, `AdminSource`, `CheckStore`, `ReviewStore`, `DemoOrderStore`). Около 62 % запросов (285 из 458) лежит в файлах `repo / store / source / access / *-db / load` и `_lib/` — остальное размазано по страницам и ручкам.

## 2. Решение: пять портов

Правило: доменный код (`lib/pipeline`, `lib/book`, `app/**`) не импортирует `@supabase/supabase-js`, драйвер Postgres, SDK облака и не читает `VERCEL_*`. Всё это — только в адаптерах под `lib/db`, `lib/store`, `lib/jobs`, `lib/kms`, `lib/host`.

### 2.1 Repository — запросы на обычном Postgres

Не один «мега-репозиторий», а существующие доменные интерфейсы + общий слой запросов:

```ts
// lib/db/sql.ts — единственное место, где живёт драйвер
export interface Sql {
  query<T>(q: CompiledQuery): Promise<T[]>;
  tx<T>(fn: (sql: Sql) => Promise<T>): Promise<T>;   // транзакции: сейчас их нет, атомарность — через rpc
}
// вход в данные семьи — только так (ADR 0002, 0003): проверка прав + ключ семьи
export function withFamily<T>(actor: Actor, familyId: string, need: Need, fn: (r: FamilyRepos) => Promise<T>): Promise<T>;
```

| Адаптер | Когда | Что это |
| --- | --- | --- |
| `supabase-js → PostgREST (Supabase Cloud)` | сейчас | как есть |
| `supabase-js → PostgREST в контейнере → управляемый Postgres` | переходный, регион kz1 | код не меняется (меняются `SUPABASE_URL` и ключ); pg_net и Vault не нужны — тик внешний (§2.3). **Проверить на стенде:** роли `service_role / authenticator` и расширения в управляемом Postgres облака |
| `Kysely + pg → Postgres` | цель | типизированные запросы, транзакции, пул соединений; `Pg*Store` заменяет `Supabase*Store` класс за классом, `Memory*` и тесты остаются |

Что уходит вместе с PostgREST: каждый запрос сейчас — отдельный HTTPS-вызов и 4 оператора в базе (в проде 155 852 вызова `set_config` за 18 дней — `docs/ARCH_PLAN.md` §1).
SQL-функции для `rpc` переносимы (обычный plpgsql), но новые не добавляем: логика над содержимым в базе несовместима с шифрованием (ADR 0002 §5).

### 2.2 ObjectStore — S3-совместимое хранилище

```ts
type Bucket = "audio" | "photos" | "books" | "illustrations" | "voice" | "voice-public";
export interface ObjectStore {
  put(b: Bucket, path: string, body: Uint8Array | ReadableStream, o: { contentType: string }): Promise<void>;
  get(b: Bucket, path: string, o?: { range?: [number, number] }): Promise<{ body: ReadableStream; size: number; contentType: string } | null>;
  head(b: Bucket, path: string): Promise<{ size: number; etag: string } | null>;
  delete(b: Bucket, paths: string[]): Promise<void>;
  list(b: Bucket, prefix: string): AsyncIterable<{ path: string; size: number }>;
  signGet(b: Bucket, path: string, ttlSec: number, o?: { downloadName?: string }): Promise<string>;
  signPut(b: Bucket, path: string, ttlSec: number, o: { contentType: string; maxBytes: number }): Promise<string>;
}
```

| Адаптер | Когда |
| --- | --- |
| `SupabaseStorage` (API Storage) | сейчас — 51 вызов |
| `S3ObjectStore` (SigV4, один на всех) | цель: Object Storage облака РК / РФ. У Supabase Storage тоже есть S3-протокол с подписью запросов в query-параметрах — тот же адаптер можно включить и на текущем стеке (**проверить** на staging) |

После шифрования файлов (ADR 0002 §4) `signGet / signPut` остаются только для незашифрованного (общая библиотека озвучки, служебное); содержимое семьи идёт через прокси приложения.

### 2.3 Scheduler и Queue — фон без pg_cron

Сейчас: один тик pg_cron раз в 5 мин → `/api/cron/kick` → самовызовы по HTTP (`fireDue`, `fireDueRefreshes`, `fireTale`, `fireAlerts`), плюс `after()` и состояние в таблицах (`stories.status`, `chapter_refresh` с захватом через rpc). Цепочки самовызовов существуют из-за лимита функции 60 с.

```ts
export interface Scheduler { register(job: { name: string; cron: string; run: () => Promise<void> }): void }
export interface Queue {
  enqueue<T>(kind: string, payload: T, o?: { key?: string; runAt?: Date; maxAttempts?: number }): Promise<void>; // key — идемпотентность
  work(kind: string, handler: (payload: unknown, ctx: { attempt: number }) => Promise<void>): void;
}
```

| Адаптер | Когда |
| --- | --- |
| `PgCronHttp` (5 заданий → `/api/cron/*`) + `after()` | сейчас |
| `ExternalTick` — cron контейнера / планировщик облака бьёт в `/api/cron/tick` с `CRON_SECRET`; список заданий — реестр в коде | переходный (в регионе РК у Yandex Cloud нет Cloud Functions и Serverless Containers — §6) |
| `PgQueue` — таблица `jobs`, выборка `FOR UPDATE SKIP LOCKED`, воркер — отдельный процесс того же образа | цель; без брокера и без новой зависимости |

### 2.4 Kms — ключи

```ts
export interface Kms {
  generateDataKey(kekId: string, aad: Record<string, string>): Promise<{ plaintext: Uint8Array; wrapped: Uint8Array }>;
  unwrap(kekId: string, wrapped: Uint8Array, aad: Record<string, string>): Promise<Uint8Array>;
  rewrap?(fromKekId: string, toKekId: string, wrapped: Uint8Array, aad: Record<string, string>): Promise<Uint8Array>;
}
```
Адаптеры: `EnvKms` (KEK — секрет окружения, AES-256-GCM; текущий стек), `YandexKms` (регионы РК и РФ). Иерархия ключей и формат — ADR 0002.

### 2.5 Hosting — контейнер

Не интерфейс, а контракт образа: `next build` с `output: "standalone"` → один Docker-образ, роли `web` и `worker`; окружение — `APP_ENV`, `APP_ORIGIN`, `REGION` вместо `VERCEL_*`; `geoCountry(headers)` читает заголовок балансировщика вместо `x-vercel-ip-country`; `/api/health` отдаёт `region`. `maxDuration` в контейнере не действует; `after()` в Node-сервере Next работает.
Адаптеры: Vercel `fra1` (сейчас; превью PR остаются на Vercel + staging), контейнер на ВМ или в Kubernetes облака РК / РФ.

### 2.6 План strangler-ом

1. **Сразу (правило в `AGENTS.md`, `docs/ARCH_PLAN.md` §6):** новые фичи — только через порты; счётчики прямых вызовов в CI не растут.
2. **Старое — по областям**, содержимое семьи первым (без него нет шифрования):

| Очередь | Область | `.from` | Storage | Примечание |
| --- | --- | --- | --- | --- |
| 1 | `lib/db` + ручки семьи `app/api` | 9 + 54 | 6 + 4 | вход `withFamily`, токены (ADR 0002 §6) |
| 2 | `lib/pipeline`, `lib/interview` | 34 + 35 | 2 | состояние конвейера, `jobs` |
| 3 | `lib/book` (+ `components` 2, `app/listen` 1) | 57 + 3 | 7 | заодно 3 rpc `chapter_refresh_*` → транзакции |
| 4 | `lib/voice`, `lib/tale`, `lib/tree`, `lib/entities`, `lib/decisions`, прочее `lib/*` | 22 + 17 + 12 + 6 + 11 + 6 | 4 + 9 | |
| 5 | `app/admin` | 87 | 4 | после обезличивания админки (ADR 0003) |
| 6 | `lib/quality`, `lib/bot`, `lib/ai`, `lib/flags`, `scripts` | 35 + 19 + 9 + 6 + 36 | 15 | не содержимое семей; скрипты с содержимым уходят в воркер региона |

3. Область закрыта, когда в ней нет импорта `@supabase/supabase-js` (правило ESLint `no-restricted-imports` + список исключений, который только сокращается).

## 3. Регионы

### 3.1 Что где лежит

| Часть | Содержимое | Где |
| --- | --- | --- |
| **Глобальная, без ПД** | `family_index(family_id, region, epoch, state)`; `token_index(token_hash → family_id)`; `login_index(HMAC(логин) → region)`; каталог тарифов и цен; флаги; обезличенная аналитика (агрегаты, k ≥ 3); `family_moves` + события; учётные записи сотрудников сервиса | текущий стек (ЕС); копия индекса — в каждом регионе, обновляется раз в 60 с |
| **Региональная** | база (всё содержимое семьи, аккаунты, организации, заказы, `ai_usage`, журнал доступа), хранилище объектов, keystore и KEK, воркеры, бюджеты и маршруты ИИ | по одному стеку на регион |

Соответствие «страна рассказчика → регион»: `KZ → kz1`, `RU → ru1` (когда появится), `KG, UZ, KR, ZZ → eu1` (текущий стек). Пока региона нет — семья в `eu1`, поле `families.region` копится (решение 07.12). Аккаунт (почта) — ПД, поэтому в глобальной части только `HMAC(логин)` → регион; сам аккаунт — в регионе. **Проверить у юриста:** считается ли пара «id семьи → регион» и `HMAC(логин)` персональными данными.

**Решение Данила по #982 (10.12): аккаунты живут в регионе своих семей; глобально — только индекс `HMAC(логин) → регион`, без адреса и без имени.** Устройство (А2г-2, флаг `regions_v1`, миграция `20261211170000_region_index.sql`):

| Индекс (глобальная часть) | Ключ | Значение | Чем считается ключ |
| --- | --- | --- | --- |
| `family_index` | `family_id` | `region`, `epoch`, `state` | — (id, не ПД) |
| `token_index` | `token_hmac` | `region` (без `family_id`) | `HMAC-SHA256(TOKEN_PEPPER, токен)` = `family_tokens.token_hash` региона |
| `account_index` | `login_hmac` | `region` | `HMAC-SHA256(AUTH_PEPPER, почта)` = `accounts.email_hmac` региона |

- Ключ индекса — тот же HMAC, что хранит регион: переезд (§4, «switching») переписывает `token_index` / `account_index` по строкам региона, не зная токенов и почт. Следствие: `TOKEN_PEPPER` и `AUTH_PEPPER` — **общие для всех регионов** (иначе переехавшая ссылка не проверится и в самом регионе).
- Пишется при создании семьи (регион — `region_defaults` по стране), каждой новой ссылки (создание, перевыпуск, ссылка киоска) и аккаунта (регион выкладки, `DATA_REGION`). Строки нет — `eu`: всё созданное до индекса физически в eu.
- Переезд — одна операция сравнения-и-замены `family_index (region, epoch) → (цель, epoch + 1)` вместе со ссылками и аккаунтами семьи (`moveFamilyIndex`).
- Индекс не содержит ПД в открытом виде; вопрос юристу (выше) остаётся.

### 3.2 Маршрутизация

- У региона свой хост (`kz.<домен>`, `eu.<домен>`); новые ссылки и QR печатаются с региональным хостом.
- Глобальный хост **только перенаправляет (307), тело запроса с ПД не проксирует:** токен → HMAC (`TOKEN_PEPPER`) → `token_index` → регион. Напечатанные QR и старые ссылки на глобальном хосте продолжают работать. Хосты регионов — env `REGION_HOSTS` (`kz1=https://kz.<домен>,…`, только https-origin); регион выкладки — `DATA_REGION`. Регион без хоста обслуживается здесь же — базой региона (`getDbFor` / `sqlFor(area, region)`). Вход по почте: аккаунт другого региона → адрес `/login` его хоста, почту вводят там (А2г-2).
- `/start`: шаг 0 «Где живёт рассказчик?» (сейчас это поле формы) — **до** ввода имени, затем переход на `/start` регионального хоста; первичный сбор идёт сразу в регионе (для РФ это требование 152-ФЗ, §5). Киоск и центр — страна центра (как решено 07.12).
- Запрос пришёл не в свой регион: в регионе остаётся отметка «семья переехала в X» → 308 на новый хост.

### 3.3 Независимость

- На пути запроса нет синхронных вызовов между регионами; регион обслуживает свои семьи при недоступной глобальной части (копия индекса локально; глобальный домен можно направить на любой регион).
- Выкладка одного образа — по регионам по очереди; миграции — workflow `migrate` с целью «регион»; флаги — общий конфиг, региональные исключения.
- Аналитика — регион сам считает агрегаты и отдаёт глобальной части числа (k ≥ 3); бот читает агрегаты регионов.
- Работа с содержимым из GitHub Actions (сейчас 19 workflows с ключом базы) переезжает в воркер региона; Actions только запускает задачу по защищённой ручке.

## 4. «Переезд семьи» (смена страны)

Запускает владелец книги в настройках после экрана подтверждения. Одна активная операция на семью, новая — не раньше чем через 30 дней после завершения прошлой.

### 4.1 Состояния (`family_moves.state`, глобальная часть, без ПД)

| Состояние | Что происходит | Семья видит | Срок |
| --- | --- | --- | --- |
| `requested` | запись о переезде (уникальна на семью) | «Переезд запрошен» | сразу |
| `preflight` | нет активных шагов конвейера и сборки; целевой регион здоров; принято согласие для новой страны; ИИ-политика региона | причина отказа, если есть (`rejected`) | ≤ 1 мин |
| `copying` | копия строк (по списку таблиц в порядке внешних ключей, upsert по первичному ключу) и объектов (префикс `<family_id>/`, сверка sha256); семья работает как обычно | «Переносим книгу. Записывать можно» | обычно минуты, предел 6 ч |
| `freezing` | запись в исходном регионе закрыта (`write_lock_until`); дожидаемся фоновых задач; докопируем изменения; удалённое в источнике удаляем в цели | на экране записи: «Переносим книгу, запись откроется через несколько минут» — кнопка неактивна, ничего не теряется | ≤ 15 мин, иначе снять блокировку и вернуться в `copying` |
| `verifying` | сверка: число строк и хэш по каждой таблице, размер и sha256 каждого объекта, пробная расшифровка в цели | то же | ≤ 5 мин; расхождение — до 3 повторов, затем `aborted` |
| `switching` | **точка фиксации** — одна операция сравнения-и-замены в `family_index` (`region`, `epoch + 1`); затем отметка «переехала» в источнике и открытие записи в цели | «Готово. Книга хранится в: …» | секунды |
| `grace` | старая копия только на чтение, пользователям не отдаётся; откат возможен | «Прежняя копия будет уничтожена <дата>» + «Отменить переезд» | N дней (предложение — 14) |
| `purging` → `done` | уничтожение ключа семьи в исходном регионе, затем физическое удаление строк и объектов; акт (числа, хэши манифеста, время) в журнал | «Прежняя копия уничтожена <дата>» | в день `purge_after`; повтор раз в сутки, тревога в бот при опоздании > 48 ч |

Сбой до `switching` → `aborted`: источник разблокирован, в цели всё удалено, семья ничего не потеряла. Весь переезд не укладывается в 24 ч → `aborted`.

### 4.2 Идемпотентность

- Каждый шаг — задача очереди с ключом `move:<id>:<шаг>:<курсор>`; обработчики — upsert и сравнение-и-замена; курсор сохраняется после каждой пачки (500 строк / 20 объектов). Воркер можно убить в любой момент.
- Истина о том, где семья, — только `family_index`; восстановление после сбоя читает его и доводит источник и цель до согласованного состояния.
- Копируется **шифртекст как есть**: ключ семьи (DEK) передаётся в целевой регион обёрнутым под ключ цели (ADR 0002 §7), сверка идёт по хэшам шифртекста — дёшево и без расшифровки.

### 4.3 Откат

До `purging`: заморозить цель → докопировать обратно созданное после переключения (тот же копировщик, цель → источник) → сверка → указатель назад → `rolled_back`. Простое «указатель назад» без обратной докопировки теряло бы рассказы, записанные после переключения, — поэтому откат всегда с ней.

### 4.4 Журнал

`family_move_events(move_id, at, from_state, to_state, actor_kind, code)` в глобальной части — без имён и текстов; в региональных журналах доступа — записи актёра `system:move` (ADR 0003 §4).

## 5. ИИ-провайдеры и трансграничная передача

Сейчас (30 дней прода): Gemini Developer API — 2 956 успешных вызовов, OpenAI — 328, Vertex (озвучка) — 597. Провайдерам уходят голос (`transcribe`, `transcribe_book`, `align`), тексты (`edit`, `translate`, `assemble`, `polish`, `judge*`, …) и имена родных в тексте вопросов (`tts`).

| Требование | Факт на 09.12 | Что делаем |
| --- | --- | --- |
| Не обучать модели | Оба провайдера на платном доступе; `content/legal/privacy.ru.md` это обещает | в `/api/health` — проверка, что ключи платные; не включать Contributor Tier у Google |
| Zero retention | Gemini Developer API: журнал запросов для контроля злоупотреблений хранится «ограниченный срок», гарантированный ZDR — только в Vertex AI. Журналы проекта в AI Studio включены по умолчанию для Interactions API (у нас — озвучка, `lib/ai/providers/gemini.ts:242`), хранение до 55 дней. OpenAI: журнал злоупотреблений 30 дней для текстовых ручек, для `/v1/audio/transcriptions` — нет; ZDR — по заявке | **сразу:** выключить журналы в AI Studio, `store: false` в Interactions; **затем:** текст и голос Gemini — через Vertex AI с региональной точкой ЕС и заявкой на исключение из журнала злоупотреблений; OpenAI — заявка на ZDR, проект с хранением в ЕС |
| Согласие на передачу за рубеж | Текст согласия называет получателей и США, но пишет «данные хранятся в Германии» (`content/legal/consent.ru.md`) | новая версия согласия: отдельный пункт о трансграничной передаче, цель, получатели, что хранится только в стране региона (юрист) |
| Регион решает, кому можно отправлять | маршруты ИИ общие (`ai_routes`) | политика региона в роутере: `REGION_AI_POLICY[region] = { providers, endpoints }` — кандидаты фильтруются по `family.region` (шаг 4 `lib/ai/router.ts`); `ai_usage` и бюджеты — региональные |

- **РК:** вызов зарубежной модели — трансграничная передача при любом сроке обработки; основание для коммерческого сервиса — согласие (ст. 16, ст. 8). В регионе РК у Yandex Cloud есть SpeechKit — кандидат на распознавание без выхода из страны (качество на казахском и корё мар — прогон `eval`).
- **РФ:** сбор и обработка ПД граждан РФ — только с использованием баз в РФ (ч. 5 ст. 18 152-ФЗ в редакции с 01.07.2025); передача зарубежным моделям — отдельный режим ст. 12 (уведомление Роскомнадзора). Практически: в `ru1` — только провайдеры в РФ (SpeechKit, YandexGPT, GigaChat) после оценки качества. До этого семьи РФ в `eu1` — риск, решение Данила (`docs/ARCH_PLAN.md` §7).
- Всё в этом разделе про законы — по вторичным источникам (§8), **не юридическое заключение; проверить у юриста.**

## 6. Облака: кандидаты (цены — публичные, **проверить** перед выбором)

| Облако | Страна | Управляемый Postgres | S3 | KMS | Контейнеры | Ориентир цены | Проверить |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Yandex Cloud, регион Казахстан** | KZ | да (PG 14–18) | да | да (+ Lockbox) | ВМ, Managed Kubernetes, Container Registry, балансировщик; **нет** Serverless Containers и Cloud Functions | PG: vCPU 13,52 ₸/ч, ОЗУ 3,63 ₸/ГБ·ч, диск HDD 26,5 ₸/ГБ·мес → хост 2 vCPU / 8 ГБ ≈ 40,3 тыс. ₸/мес; ВМ: vCPU 8,70 ₸/ч, ОЗУ 2,33 ₸/ГБ·ч → 2 vCPU / 4 ГБ ≈ 19,2 тыс. ₸/мес; S3 16,7 ₸/ГБ·мес; KMS ≈ 24 ₸ за 10 тыс. операций (с НДС) | юрлицо-оператор и адрес ЦОД, договор обработки ПД; pg_cron и роли в управляемом PG; SpeechKit в регионе |
| PS Cloud Services (ps.kz) | KZ | DBaaS заявлен (MySQL, PostgreSQL) | да: 12,10 ₸/ГБ·мес, исходящий трафик 6,10 ₸/ГБ (с 01.10.2025) | нет данных | облачная платформа (ВМ) | S3 дешевле всех в таблице | состав и цена DBaaS, KMS, SLA |
| Kazteleport (SmartCloud) | KZ | DBaaS PostgreSQL: пример 50 ГБ ≈ 29,7 тыс. ₸/мес; конфигурации от 7,6 тыс. ₸ (1 vCPU / 2 ГБ) | да, от 2 660 ₸/мес | нет данных | IaaS, Managed Kubernetes | — | на портале SmartCloud DBaaS и Kubernetes помечены «скоро» — уточнить, что реально доступно |
| Servercore (servercore.kz) | KZ (**проверить локацию**) | да (PG 12–16), vCPU ≈ 3,9–4,7 тыс. ₸/мес, ОЗУ ≈ 1,3–2,1 тыс. ₸/ГБ·мес | да | нет данных | Managed Kubernetes | — | где физически ЦОД, версии PG |
| QazCloud | KZ | нет данных | хранение есть | нет данных | IaaS | по запросу | всё |
| **Yandex Cloud, регион Россия** | RU | да, vCPU 1,88 ₽/ч | да, ≈ 2,4 ₽/ГБ·мес | да | ВМ, Kubernetes, Serverless Containers | хост PG 2 vCPU / 8 ГБ ≈ 5,6 тыс. ₽/мес (оценка) | те же адаптеры, что в РК; SpeechKit, YandexGPT |
| Selectel | RU | да | да, ≈ 1,3 ₽/ГБ·мес | **проверить** | Kubernetes, ВМ | — | KMS |
| Cloud.ru (Evolution) | RU | да | да, ≈ 1,5 ₽/ГБ·мес | **проверить** | Kubernetes | — | GigaChat рядом |
| VK Cloud | RU | да | да | **проверить** | Kubernetes | выше среднего | — |
| Timeweb Cloud | RU (+ локация Алматы) | да | да, 10 ГБ — 79 ₽ | нет данных | ВМ, Kubernetes | самый дешёвый вход | какие сервисы есть в локации Алматы |

Предложение: **Yandex Cloud** для `kz1` и `ru1` — единственный кандидат, где подтверждены сразу управляемый Postgres, S3, KMS и реестр контейнеров в регионе РК, и один набор адаптеров (`S3ObjectStore`, `YandexKms`) закрывает оба региона. Запасной для РК — PS Cloud (S3) + Servercore или Kazteleport (Postgres). Привязки к Yandex не возникает: наружу торчат только S3, Postgres и порт `Kms`.

## 7. Последствия и отвергнутое

- **Плюс:** регион — это «Postgres + S3 + KMS + контейнер», поднимается в любом облаке; транзакции и минус сетевой круг на запрос; шифрование и права — в одном входе `withFamily`.
- **Цена:** ≈ 14 чатов на порты (`docs/ARCH_PLAN.md` §3); на переходе живут два адаптера базы; превью Vercel остаются привязанными к staging в ЕС (только синтетические данные).
- **Отвергнуто — один глобальный Postgres с колонкой `region`:** не выполняет хранение в стране.
- **Отвергнуто — глобальный хост как прокси:** ПД проходили бы через сервер вне страны до записи в регионе.
- **Отвергнуто — переписать все 458 запросов одним PR:** нельзя проверить; strangler по областям с неизменными интерфейсами и `Memory*`-тестами.
- **Отвергнуто — брокер очередей (Kafka, RabbitMQ, SQS):** лишний сервис на регион; очередь на Postgres переносима вместе с базой.
- **Отвергнуто — Supabase Auth для входа v3 (`docs/v3/PLAN.md`):** привязал бы аккаунты к Supabase и к одному региону; нужен порт `Auth` (решение Данила, `docs/ARCH_PLAN.md` §7).

## 8. Источники (проверено 09.12.2026)

- Закон РК № 94-V, ст. 12 и 16 в редакции Закона № 326-VIII (действует с 25.08.2026): обзоры [the-tech.media, 15.10.2026](https://the-tech.media/en/articles/saas-i-zarubezhnye-ii-modeli-gde-hranit-dannye-i-chto-razreshaet-zakon-o-personalnyh-dannyh-v-kazahstane), [uppersetup.com](https://uppersetup.com/ru/blog/personal-data-and-localisation-in-kazakhstan-in-2026-law-no); текст закона — [prg.kz](https://prg.kz/m/amp/document/31396226/1/60000).
- 152-ФЗ, локализация с 01.07.2025 (Закон № 23-ФЗ): [habr.com/ru/post/949628](https://habr.com/ru/post/949628), [habr.com/ru/articles/943422](https://habr.com/ru/articles/943422).
- Узбекистан, ст. 27-1 после поправок 26.03.2026: [kun.uz](https://kun.uz/ru/news/2026/03/28/xraneniye-nekotoryx-personalnyx-dannyx-za-predelami-uzbekistana-razresheno).
- Gemini API: [zero data retention](https://ai.google.dev/gemini-api/docs/zdr), [журналы](https://ai.google.dev/gemini-api/docs/logs-policy). OpenAI: [your data](https://developers.openai.com/api/docs/guides/your-data), [data residency](https://developers.openai.com/api/docs/guides/data-residency).
- Yandex Cloud, регион Казахстан: [сервисы](https://yandex.cloud/ru-kz/services), тарифы [PostgreSQL](https://yandex.cloud/ru-kz/docs/managed-postgresql/pricing), [Compute](https://yandex.cloud/ru-kz/docs/compute/pricing), [Object Storage](https://yandex.cloud/ru-kz/docs/storage/pricing), [KMS](https://yandex.cloud/ru-kz/docs/kms/pricing).
- PS Cloud: [тарифы с 01.10.2025](https://www.ps.kz/ru/news/new-tariff-2025). Kazteleport: [PaaS](https://kazteleport.kz/services/oblachnye-servisy/paas-services/), [SmartCloud](https://kazteleport.kz/smartcloud/). Servercore: [PostgreSQL](https://servercore.kz/services/cloud-databases/cloud-databases-postgresql/).
- Supabase Storage, S3-протокол: [документация](https://supabase.com/docs/guides/storage/s3/compatibility).
