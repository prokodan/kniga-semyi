# Фоновые задания: реестр, очередь `jobs`, внешний тик (А2б, флаг `jobs_v2`)

ADR 0001 §2.3 (Scheduler / Queue), ARCH_PLAN §1 (фон ≈ 45 % времени базы), §3 строка А2б. Issue #953.

## 1. Было → стало

| | Было (флаг выключен — так и остаётся) | Стало (`jobs_v2`) |
| --- | --- | --- |
| Кто будит | 5 заданий pg_cron, 4 из них — pg_net → `/api/cron/*` (секреты в Vault) | любой внешний тик → одна ручка `POST /api/cron/tick` (`Bearer CRON_SECRET`) |
| Что делать | код ручек `kick`, `digest`, `weekly`, `quality-digest` | реестр `lib/jobs/registry.ts`: имя, расписание (UTC) или «по событию», время, повторы |
| Цепочки шагов | самовызовы `fetch(after())`: `fireRefresh`, `fireChapter`, `fireTale`, `fireAlerts` | продолжение — задание в очереди (`then`), тик подталкивает себя (`nudgeTick`) |
| Повторы | нет (сбой — ждать следующего тика pg_cron) | backoff 30 с → ×2 → ≤ 1 ч; после `maxAttempts` — `dead`, видно в `/status` |
| Двойная работа | гонки самовызовов страховали замки в таблицах | захват задания с токеном; минута расписания — один раз, сколько бы тиков ни пришло |
| Переносимость | pg_cron, pg_net, Vault — только Supabase | таблица + код; на прямом Postgres — `select … for update skip locked` |

## 2. Как устроено

- **Таблица `jobs`** (миграция `20261210010000_jobs.sql`, только добавляет; grant `service_role`, RLS): `kind`, `key`
  (уникальный), `payload` (только id и числа), `status` queued | running | done | dead, `available_at` (для running —
  конец аренды), `attempts`, `max_attempts`, `locked_by` (токен захвата), `last_error` (код, без текста исключения).
- **Идемпотентность по `key`.** Пока задание в очереди или идёт, второе с тем же `key` не встаёт. Задание события при
  окончании освобождает `key` (`key#id`) — следующее событие встанет. Минута расписания (`cron:<имя>:<минута UTC>`) и
  задания с `keepKey` `key` держат до очистки.
- **Захват.** Сайт на Vercel (нет прямого Postgres) — `lib/db/jobs.ts`: выборка кандидатов и `update … where id = ? and
  attempts = <прочитанное> and available_at <= now` — Postgres перепроверяет условие под замком строки, второй
  захват получает 0 строк. Прямой Postgres (kz1, каркас А3в) — `lib/jobs/sql-store.ts`, один запрос с `for update skip
  locked`. Без rpc и без pg_cron (правило долга). Обе реализации и память проверяет один набор тестов
  (`lib/jobs/jobs-store.test.ts`, PGlite).
- **Тик** (`lib/jobs/queue.ts` → `runTick`): поставить созревшие минуты расписания → брать готовые задания (до 4 разом,
  только те, что успеют до конца функции: `timeoutMs` ≤ остатка из 52 с) → обработчик → готово / повтор / dead →
  продолжения (`then`) после освобождения `key`. Ближайшее задание станет готово ≤ 40 с (окно тишины главы) — тик
  ждёт его; после ошибки не ждёт (повтор — следующему тику). Осталось готовое — тик подталкивает себя (≤ 20 звеньев).
- **Аренда** = `timeoutMs` + 30 с. Функцию убили — после аренды задание возьмёт другой тик, попытка засчитана;
  аренда истекла `maxAttempts` раз — `dead (lease_expired)`.
- **Каркас А3в** (`lib/db/sql`, Kysely + pg, флаг `repo_sql`) слит параллельно: следующий шаг — отдать `sqlJobStore` его пул (`query(text, params)`), тогда и на Vercel захват станет одним запросом `skip locked`; таблица `jobs` уже в `lib/db/sql/schema.ts`.
- **Обработчики идемпотентны**: сборка главы — через прежний захват `chapter_refresh` и `source_hash`; сводка и
  неделя — одна минута расписания; очистка кэша и `jobs` — удаление по условию; тревоги бота — своё состояние.

## 3. Реестр (`lib/jobs/registry.ts`, `lib/book/assemble/refresh-jobs.ts`)

| Задание | Когда (UTC) | Было | Время / попытки |
| --- | --- | --- | --- |
| `stories.stuck` | `*/5` | `kick` → `runKick` (перезапуск `/process`) | 50 с / 1 (следующая пятиминутка) |
| `chapters.due` | `*/5` | `kick` → `dueChapters` → `fireDue` (отметка «timer» + самовызов) | 25 с / 1 |
| `chapter.due` | событие, `keepKey` | — (ключ-отпечаток изменения раздела, см. §6) | 10 с / 3 |
| `chapters.queue` | `*/5` | `kick` → `runRefreshQueue` (брошенные и созревшие отметки) | 15 с / 1 |
| `chapter.refresh` | событие | `fireRefresh` → `/api/cron/assemble {refresh: true}` | 50 с / 3, backoff 30 с…5 мин |
| `tales.due` | `*/5` | `kick` → `fireTale` → `/api/cron/tale` | 15 с / 1 |
| `tale.step` | событие | цепочка `/api/cron/tale {family}` | 50 с / 3 |
| `ai_cache.purge` | `2 * * * *` | `kick` в минуты 0–4 | 40 с / 2 |
| `payments.reconcile` | `*/5` (флаг `payments_v2`) | — (новое, #984) | 25 с / 1 |
| `family.export` | по событию: «Собрать архив» в кабинете (флаг `accounts_v1`; без `jobs_v2` — после ответа ручки) | — (новое, S2d) | 55 с / 3 |
| `families.deletion_due` | `17 * * * *` (флаг `accounts_v1`) | — (новое, S2d; раньше — только workflow delete-families) | 55 с / 1 |
| `files.parts_cleanup` | по событию: первая часть загрузки записи по кускам (`/api/media/upload`, флаг `files_enc`), через сутки | — (новое, А4-2, #1022) | 20 с / 3; свежие части — повтор через сутки |
| `bot.alerts` | `*/5` (флаг `bot_v2`) | `kick` → `fireAlerts` → `/api/cron/alerts` | 25 с / 1 |
| `bot.digest` | `0 4 * * *` (09:00 Алматы), догон 2 ч | pg_cron `bot-digest` → `/api/cron/digest` | 25 с / 3 |
| `bot.weekly` | `0 4 * * 1`, догон 3 ч | pg_cron `bot-weekly` → `/api/cron/weekly` | 25 с / 3 |
| `quality.digest` | `23 * * * *` (флаг `quality_loop`) | pg_cron `quality-digest` | 52 с / 1 |
| `jobs.cleanup` | `41 3 * * *` | — | done — 3 сут (`chapter.due` — 1 сут), dead — 14 сут |

Pg_cron `cron-history-cleanup` (чистит историю самого pg_cron) — не переносится: уходит вместе с pg_cron.

Новое задание: строка в реестре + обработчик (идемпотентный, только коды в `last_error`, `note` — только числа) +
строка в этой таблице. Событие — `enqueueJob({ kind, key, payload }, { origin })` из `lib/jobs/client.ts`.

## 4. Источники тика

Ручка принимает любой источник с `Authorization: Bearer CRON_SECRET` (GET или POST); минута расписания выполняется
один раз, поэтому два источника сразу — не ошибка.

| Где | Источник | Как |
| --- | --- | --- |
| Сейчас, Vercel **Hobby** | pg_cron `kick-stuck` (уже есть, раз в 5 мин) | адрес в Vault `kick_url` → `/api/cron/tick` (SQL §5, шаг 3). Новых заданий pg_cron нет |
| Сейчас, страховка | Vercel Cron, `vercel.json` → `7 3 * * *` | Hobby разрешает только раз в сутки (чаще — выкладка падает); при выключенном флаге тик — 200 и ничего |
| Vercel **Pro** | Vercel Cron | в `vercel.json` расписание `*/5 * * * *` — одна строка; после этого `kick-stuck` можно выключить |
| kz1 (Yandex Cloud, контейнер) | cron / systemd timer ВМ или Kubernetes `CronJob` | `curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" https://<сайт>/api/cron/tick` раз в 1–5 мин; позже — воркер-процесс того же образа: цикл `runTick` с `sqlJobStore(pool)` без HTTP |
| Любой | cron-job.org / планировщик облака | тот же POST |

Подталкивание после события (`?nudge=1`, без расписания) — отметка сборки главы ставит `chapter.refresh` и сразу будит
тик, глава собирается без ожидания пятиминутки (как раньше самовызов).

## 5. Включение `jobs_v2`

Флаг глобальный (`FLAGS_ON`). Превью (`FLAGS_ON=*`) — уже включён; Production — выключен.

1. **Staging / превью.** Миграция в staging — workflow `migrate` (target `staging`). Превью ветки `preview/**` смотрит в
   staging; включён флаг — `/api/cron/kick` отвечает `skipped: jobs_v2…`, тик работает. Проверка — §7.
2. **Прод, миграция.** Слияние PR → workflow `migrate` создаёт `jobs` (до этого флаг включать нельзя: тик ответит 500,
   `fireRefresh` молча вернётся на старый путь).
3. **Прод, флаг.** Vercel → Settings → Environment Variables → Production → `FLAGS_ON`: добавить `jobs_v2` к текущему
   списку → Redeploy. Пока идёт сборка, работает старая выкладка (фон прежний).
4. **Прод, источник тика (Hobby) — сразу, как новая выкладка стала Current** (с этой минуты `kick` молчит). SQL Editor:
   ```sql
   -- pg_cron kick-stuck теперь бьёт в тик (тот же домен, путь /api/cron/tick). Обратно — replace наоборот.
   select vault.update_secret(s.id, replace(d.decrypted_secret, '/api/cron/kick', '/api/cron/tick'))
     from vault.secrets s join vault.decrypted_secrets d on d.id = s.id where s.name = 'kick_url';
   ```
   Между шагами 3 и 4 фон по расписанию стоит (события — отметки глав — идут через очередь сами), поэтому — подряд.
   Через 5–10 мин: `/status` бота — строка «⚙️ Фон (jobs)», тик ≤ 5 мин назад; пульс зелёный.
5. **Прод, отключить pg_cron** (после суток без 🟠 в `/status`). Обратимо (`active := true`):
   ```sql
   -- задания, которые теперь в очереди jobs
   select cron.alter_job(jobid, active := false) from cron.job where jobname in ('bot-digest', 'bot-weekly', 'quality-digest');
   -- когда тик идёт из другого источника (Vercel Pro */5 или cron kz1) — и сам kick-stuck с его уборкой истории:
   -- select cron.alter_job(jobid, active := false) from cron.job where jobname in ('kick-stuck', 'cron-history-cleanup');
   ```
   Удалять задания (`cron.unschedule`) и функцию `cron_kick_status` — отдельным PR после переезда (счётчик `cron` в
   `scripts/debt-baseline.json` уменьшится вместе с миграцией, которая их снимет).

**Откат:** вернуть `kick_url` на `/api/cron/kick` (SQL шага 4 с заменой наоборот) и убрать `jobs_v2` из `FLAGS_ON` →
Redeploy; если сделан шаг 5 — `active := true`. Таблица `jobs` остаётся (только добавлена).

## 6. Кто вызывал `chapter_refresh_mark` ~2 272 раза

Замер — прод, `pg_stat_statements` (только чтение, 10.12): таблица `chapter_refresh` появилась 05.12, то есть
2 272 вызова — **за ~4 дня при 4 семьях** (≈ 570 в сутки, 26 мс каждый — 59 с базы). Рядом: `chapter_refresh_claim`
5 486, `chapter_refresh_finish` 1 744, выборка созревших строк семьи (`fireDueRefreshes(familyId)` после каждой
сборки) — ровно 1 744, `park` 2 187, `get` 6 336. За последние сутки (edge-логи) — ни одного `mark`: поток идёт
только при живой работе семей, а не постоянно.

Кто отмечает (по коду) и что сделано:

| Источник | Сколько | Что сделано |
| --- | --- | --- |
| **Таймер kick → `dueChapters` → `markTimer`** — раздел, у которого готовая история новее главы, а хэш источника тот же (кусок рассказа из соседнего раздела #677, история обновилась без смены текста): сборщик отвечает «делать нечего», `updated_at` главы не меняется, раздел снова «пора» на следующем тике — до 48 ч (`ASSEMBLE_WINDOW_MS`). Строки после `finish` нет, поэтому `markTimer` пишет каждый раз; каждый круг = mark + claim + сборка + finish + выборка соседей | оценка — основная доля: заходов, дошедших до `finish`, 1 744 из 2 272 отметок; за последние сутки (48 ч после последних правок семей прошли) — 0, как и должно быть у этого цикла | `jobs_v2`: задание `chapter.due` с ключом-отпечатком (с какого изменения раздел «пора» + строки главы + окно 10 мин / 6 ч) — одно изменение = один заход за окно: **576 → ≤ 9 за 48 ч** на такой раздел (тест `refresh-dedupe.test.ts`). Корень (сборщик не отмечает «проверено») — #964, это логика сборщика |
| **Опросы `/process` готовой истории** (экран записи, киоск, kick-stuck, heal) — ответ `done: true` с `ran: null`; каждый вызывал `hookStoryReady`: чтение раздела (1–2 запроса) + `get` + `mark`, если строка есть | десятки–сотни на историю, пока экран открыт | без флага (багфикс): `hookStoryReady` только когда этот вызов сделал шаг (`ran`) |
| **Страница записи шлёт «ушли» дважды** (`pagehide` + `visibilitychange`) → две отметки «closed»; если сборка уже захвачена — вторая ставила `rerun` = лишняя пересборка | по 2 на уход со страницы | без флага: повтор «closed» на созревшую строку или в пределах 20 с — без `mark`, только толчок; клиентскую часть (один beacon) — Z1, #965 |
| «Готова история» на строку, которая уже созрела и не собирается | — | без флага: `mark` не пишем (`pendingMark`) — захват и так возьмёт |
| «Решения», «Вписать руками» (окно 20 с), связка следующей главы, раздел закрыт ответом / пропуском | по событию | без изменений — это настоящие причины |

Хранилище очереди (`sqlRefreshStore`) перенесено в `lib/db/chapter-refresh.ts` без изменений: долг `.from` 420 → 415,
`.rpc` 9 → 6.

## 7. Проверка на превью / staging (сутки наблюдения не нужны)

- `POST <превью>/api/cron/tick` (Bearer) → 200, `scheduled` — задания `*/5`, `done` ≥ 1; повтор в ту же минуту —
  `scheduled: []` (минута — один раз).
- `POST <превью>/api/cron/kick`, `/digest`, `/weekly`, `/quality-digest`, `/alerts`, `/assemble` и `/tale` без тела →
  `{"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}`.
- staging: `select kind, status, count(*) from jobs group by 1, 2` — `cron:*` задания `done`, `dead` нет.
- e2e `chapter-fast.family.spec.ts` (обычный прогон, флаги включены) идёт через очередь: отметка → `chapter.refresh`
  → тик → глава; `e2e-prod` (`FLAGS_ON=none`) — старый путь.

Что смотреть после включения в проде: `/status` — «⚙️ Фон (jobs)»: в очереди ≈ 0, упало за сутки 0, тик ≤ 5 мин;
пульс (`cron-pulse`) — `tick_age_min` ≤ 20; логи Vercel — строки `[tick]`; `pg_stat_statements` через сутки —
`chapter_refresh_mark` должно стать в разы меньше при той же активности семей.

## 8. PDF книги фоном (ARCH_PLAN §2 п. 8) — следующий чат, #967

Ляжет на ту же очередь без новой инфраструктуры:

- кнопка «Скачать книгу» → `enqueueJob({ kind: "book.pdf", key: "book.pdf:<family>:<хэш содержимого>", payload: { family, langs } }, { origin })`
  и ответ сразу: «Готовим PDF…»; тот же хэш — задание уже стоит или готово (`keepKey`), второй раз не рендерим;
- обработчик режет работу на шаги ≤ 50 с: `prepare` (главы, картинки — загрузка по 8 с, кэш в хранилище) → `render:<язык>`
  → `upload`; каждый шаг возвращает `then` со следующим (цепочка, как `chapter.refresh`), прогресс — в `jobs.result`
  (`{ step, of }`) или своей строке `books`; страница опрашивает лёгкий статус (как `chapter-status`);
- сбой шага — backoff и повтор только этого шага; `dead` — «Не получилось, попробуйте ещё раз» и тревога в боте;
- в контейнере kz1 рендер — в воркере без лимита 60 с: тот же обработчик, шаги можно склеить.

## 9. Не сделано / потом

- Кнопка админки «Собрать главы семьи сейчас» (`fireChapter` → `/api/cron/assemble` с телом) и цепочка шагов в ней —
  прежние (служебный инструмент); `/api/cron/assemble` и `/api/cron/tale` с телом работают при любом флаге.
- `/api/health` по-прежнему показывает `cron_kick_status` (pg_cron) — поменять, когда pg_cron выключат.
- Пульс при `jobs_v2` смотрит на тик; правило «сводка 09:00 не ушла» в пульсе опирается на pg_cron `bot-digest` —
  после его отключения проверка сводки в пульсе молчит (тревога бота «сводка не ушла» остаётся).
- Удаление заданий pg_cron миграцией, health / пульс без `cron_kick_status`, Vercel Pro → `*/5` — #966.
