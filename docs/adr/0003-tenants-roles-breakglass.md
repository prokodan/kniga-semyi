# ADR 0003 — Арендаторы, роли и break-glass

- **Статус:** предложено (чат 3A, 09.12.2026).
- **Зачем:** принцип приватности №1: доступ к конкретной семье — только break-glass через суперадминку с журналом, везде остальное — только обезличенное. Плюс центры и B2B как отдельные арендаторы.
- **Связано:** ADR 0001 (вход `withFamily`), ADR 0002 (ключ семьи), `docs/v3/PLAN.md` (вход, `orgs`, `family_members` — уточняется этим ADR).

## 1. Что есть сейчас

| Факт | Где |
| --- | --- |
| Семья — по ссылке с токеном, прав внутри семьи нет (кто знает ссылку — может всё) | `lib/db/access.ts` |
| Админка — один общий `ADMIN_PIN`, cookie на 12 ч; проверка — примерно в 40 местах кода | `app/admin/ai/_lib/pin.ts`, `session.ts` |
| **Кабинет центра входит по тому же `ADMIN_PIN` и получает cookie админки** — сотрудник центра с PIN видит всю админку | `app/api/center/login/route.ts` |
| Киоск — один общий `KIOSK_PIN` на все планшеты, cookie до конца дня; волонтёр — id в cookie без прав | `app/api/kiosk/_lib/pin.ts` |
| Организаций нет: центр один, зашит константой (`CENTER_REGION`, `source = kiosk`) | `lib/family-region.ts`, `families.source` |
| `/admin/families` показывает имя семьи и готовые ссылки с токеном (`/f/<токен>`, `/book/<токен>`) | `app/admin/families/_lib/families.ts:168–176` |
| Журнала доступа нет; база — одна роль `service_role` на всё | `lib/db/index.ts` |

## 2. Роли

| Роль | Кто | Видит | Не видит |
| --- | --- | --- | --- |
| **Семья: владелец** | создал книгу; аккаунт или владельческий токен | всё своей семьи; настройки, перевыпуск ссылок, смена страны, удаление, журнал доступа | чужие семьи |
| Семья: редактор / гость | родственники; аккаунт или гостевой токен | редактор — запись и правки; гость — чтение и прослушивание | настройки, удаление |
| **Центр: администратор** | сотрудник организации | семьи **своей** организации: очередь, архив (только с `archive_consent`), волонтёры, сводка | другие организации, админку сервиса |
| Центр: волонтёр | ведёт запись на киоске | сессию, которую ведёт, и очередь дня | архив, настройки |
| **Оператор** | поддержка сервиса | обезличенное: короткий id / псевдоним, статусы, счётчики, расходы, ошибки кодами; действия без содержимого (перезапуск конвейера, перевыпуск ссылки на контакт семьи, запуск удаления по запросу) | имена, тексты, аудио, токены |
| **Суперадмин** | Данил (и ещё один человек — решение) | то же, что оператор; содержимое одной семьи — **только с открытым break-glass** | содержимое без гранта |
| `system:<задача>` | конвейер, сборщик, переезд, удаление | семью, с которой работает задача | — (в журнале — id задачи) |

## 3. Схема данных

Региональная база (рядом с данными семей):

```sql
create table public.orgs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, name text not null,
  kind text not null,                         -- center | b2b
  country text not null,                      -- регион семей организации (киоск и центр — страна центра)
  default_packs text[], default_book_langs text[],
  created_at timestamptz not null default now()
);
create table public.users (                   -- аккаунты семей и сотрудников организаций
  id uuid primary key default gen_random_uuid(),
  login_hmac bytea not null unique,           -- поиск; сама почта — шифртекстом
  email_enc text not null, name_enc text, ui_locale text,
  created_at timestamptz not null default now()
);
create table public.org_members    (org_id uuid references public.orgs, user_id uuid references public.users, role text not null /* org_admin | volunteer */, active boolean not null default true, primary key (org_id, user_id));
create table public.family_members (family_id uuid references public.families on delete cascade, user_id uuid references public.users, role text not null /* owner | editor | viewer */, primary key (family_id, user_id));
alter table public.families add column org_id uuid references public.orgs;        -- null — семья сама по себе
-- family_tokens — ADR 0002 §6; family_keys — ADR 0002 §2

create table public.break_glass_grants (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null, family_id uuid not null,
  reason_code text not null,                  -- support_request | incident | legal | data_repair
  ticket text,                                -- номер обращения, без ПД
  opened_at timestamptz not null default now(),
  expires_at timestamptz not null,            -- не больше 60 минут
  closed_at timestamptz, closed_by text
);
create table public.access_log (              -- только добавление: у роли приложения нет update и delete
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor_kind text not null,                   -- family | org | operator | superadmin | system
  actor_id text not null,                     -- id аккаунта, токена или задачи; не имя
  family_id uuid, action text not null,       -- read | write | export | key_open | key_destroy | grant_open | grant_close | move
  resource text,                              -- таблица или бакет и id; без содержимого
  grant_id uuid, request_id text, ip_hmac bytea
);
```

Глобальная часть (без ПД семей): `staff(id, email, role /* operator | superadmin */, totp_secret, active)`, `orgs_index(org_id, region)`.

Каждой новой таблице — `grant` для роли приложения и RLS, как требует `AGENTS.md`.

## 4. Где проверяются права

Три слоя; обойти первый нельзя, не сломав второй.

1. **Вход в ручку:** `requireActor(req)` → `Actor` (`family` по токену или аккаунту; `org` по сессии организации; `operator / superadmin` по входу сотрудника с TOTP; `system` по `CRON_SECRET` или из воркера). Проверки PIN, разбросанные примерно по 40 местам, сводятся сюда.
2. **Вход в данные семьи — единственный:** `withFamily(actor, familyId, need, fn)` (ADR 0001 §2.1):
   - решает `can(actor, need, family)` — одна чистая функция в `lib/authz`, покрыта таблицей тестов «роль × действие»;
   - для `operator` — всегда отказ; для `superadmin` — только при действующем гранте на эту семью;
   - пишет `access_log` (`key_open`) **до** выдачи ключа; запись не удалась — ключ не выдаётся;
   - только после этого разворачивает DEK семьи (ADR 0002) и отдаёт репозитории.
   Без `withFamily` содержимое — шифртекст: забытая проверка в новой ручке не раскрывает данные.
3. **База:** роль приложения не видит схему keystore; роль аналитики и бота видит только представления без колонок содержимого; RLS остаётся включённым без политик (защита от anon-ключа).

Линтер: импорт репозиториев семьи вне `withFamily` и импорт `lib/kms` вне `lib/db` — ошибка.

## 5. Break-glass

1. Суперадмин открывает грант: короткий id семьи, код причины, номер обращения, срок ≤ 60 минут, второй фактор.
2. Сразу: запись `grant_open` в `access_log` и тревога в бот — «break-glass открыт: семья <псевдоним>, причина <код>, до <время>» (обезличенно, как требует решение P1a).
3. Админка показывает содержимое этой семьи с плашкой «Доступ по break-glass до …»; каждое чтение — строка журнала (`read`, таблица, id).
4. Закрытие — вручную или по сроку (`grant_close`); в еженедельной сводке бота — число грантов и чтений.
5. Семья видит в настройках «Журнал доступа»: дата, «сотрудник сервиса», причина (решение Данила — `docs/ARCH_PLAN.md` §7).

Без гранта админка работает на обезличенных представлениях: короткий id или `pseudo(familyId)`, источник, регион, статусы, числа, расходы.

## 6. Что меняется в существующем коде

| Что | Откуда | Куда |
| --- | --- | --- |
| Кабинет центра | вход по `ADMIN_PIN`, cookie админки | сессия организации (`org_members`), своя cookie; до входа v3 — отдельный секрет на организацию |
| Киоск | общий `KIOSK_PIN` | PIN или вход волонтёра организации; семья киоска получает `org_id` |
| `/admin/families` | имя семьи и ссылки с токеном | короткий id, без ссылок; «перевыпустить ссылку на контакт семьи»; содержимое — через break-glass |
| Админка сервиса | один `ADMIN_PIN` | учётные записи `staff` с ролью и TOTP |
| Удаление семьи | workflow `delete-families` с service-ключом | действие оператора → задача региона → уничтожение ключа (ADR 0002 §5) |

## 7. Порядок внедрения

1. **До первой оплаты:** развести вход центра и админки; убрать имена и ссылки из `/admin/families`; `access_log` и запись в него из существующих чтений админки; тревога в бот при просмотре семьи из админки.
2. `lib/authz` (`Actor`, `can`, таблица тестов) + `requireActor` вместо разрозненных проверок.
3. `orgs`, `org_members`, `families.org_id`; перенос киоска и кабинета.
4. `staff` + break-glass + обезличенные представления.
5. Вход семьи по аккаунту (`users`, `family_members`) — вместе с v3, через порт `Auth`.
6. Аудит прав вторым ревьюером до включения флагов в проде (как уже записано в `docs/v3/PLAN.md`).

## 8. Отвергнутое

- **RLS с политиками как основная защита:** сервер ходит под одной ролью; политики на 43 таблицах — второй источник правды о правах, не переносимый между адаптерами. Права — в коде, база — второй рубеж.
- **Отдельная «суперадминка» как второй сервис:** дублирует вход и выкладку; достаточно гранта и журнала в том же приложении.
- **Правило двух человек на каждый грант:** в команде из двух человек останавливает поддержку; вместо него — мгновенная тревога в бот и недельный отчёт (решение Данила).
