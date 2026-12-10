# Права: lib/authz

Чат S1в, 10.12.2026 (план 3B, строка S1a; первый чат волны А5). Основание — ADR 0003 §2 и §4, `docs/v3/AUTH.md` §7 и §10.
Флаг не нужен: рефакторинг без смены поведения, это доказывают тесты-сторожа (§7).

## 1. Где что

| Файл | Что |
| --- | --- |
| `lib/authz/types.ts` | `Actor`, `Need`, списки действий `FAMILY_ACTIONS` / `ORG_ACTIONS` / `SERVICE_ACTIONS`, `Verdict`, `CENTER_ORG` |
| `lib/authz/can.ts` | `can(actor, need)` — одна чистая функция прав; `familyVerdict` (права внутри семьи), `DANGEROUS`, `VERDICT_MESSAGE` |
| `lib/authz/actor.ts` | сборка `Actor` из cookie по PIN и гранта break-glass — чистые функции под тесты; `orgOfSource` |
| `lib/authz/server.ts` | вход в ручку: `actorFor`, `requireActor`, `authorize`, `allowed`; семья — `requireFamilyActor`, `requireFamilyDanger`, `requireMemberAction`; `AuthzError` |
| `lib/authz/index.ts` | чистая часть для импорта (`@/lib/authz`); сервер — `@/lib/authz/server` |
| `lib/auth/roles.ts` | `can()` S1б — теперь делегат `familyVerdict` (одна таблица правды); имена S1б оставлены для `lib/auth` и экранов |

Кто зовёт: `requireFamily(token, action)` (`app/api/_family/http.ts`) — обёртка над `requireFamilyActor`; `isAdmin()`, `isCenter()`,
`isKiosk()`, `requireCenter*()`, `requireKiosk*()` — над `allowed()`; действия админки «перевыпустить ссылку», «вернуть»,
«показать данные семьи» — `can()` / `requireActor()` с действием.

## 2. Модель

**Actor — кто пришёл.**

| `kind` | Откуда сегодня | Поля |
| --- | --- | --- |
| `link` — гость по ссылке | токен ссылки семьи (`x-family-token`, путь, тело); права редактора (Р7) | `familyId` |
| `member` — участник семьи | аккаунт S1б (флаг `accounts_v1`), `family_members` | `familyId`, `role` owner / editor / viewer, `accountId`, `fresh` (код ≤ 10 мин) |
| `center` — центр | `CENTER_PIN` → `org_admin`; `KIOSK_PIN` → `volunteer` | `orgId` (`aknc`), `role`, `volunteerId` |
| `operator` | ни один вход пока не даёт — заготовка под `staff` (§5) | `staffId` |
| `superadmin` | `ADMIN_PIN` (cookie `ks_admin`) | `staffId` = `admin:<12 hex>` (как в `access_log`), `grants` — семьи из cookie `ks_reveal` |
| `system` | в таблице; ручки фона пока сами сверяют `CRON_SECRET` / служебный токен | `job` |

**Need — что он хочет:** действие + ресурс.

- семья `{ action, family: { id, orgId?, archiveConsent? } }` — `read`, `record`, `edit`, `pay`, `settings`, `manage_links`,
  `manage_members`, `transfer_owner`, `export`, `delete`, `move`, `view_access_log`;
- организация `{ action, org }` — `org_view`, `org_archive`, `org_manage`, `kiosk`;
- сервис `{ action }` — `service_view`, `service_manage`, `refund`, `open_grant`, `lab` (Ф2: «Лаборатория» админки).

**Verdict:** `ok` · `need_owner` (войдите как владелец) · `need_reauth` (владелец, нужен код ещё раз) · `need_grant` (суперадмину нужен
break-glass) · `forbidden`. Неизвестное действие или действие не того ресурса — `forbidden` (закрыто по умолчанию).
HTTP: `need_reauth` и «никто не вошёл» (`no_actor`) — 401, остальное — 403 (`authzStatus`).

**Опасные действия** (`DANGEROUS`): `manage_links`, `manage_members`, `transfer_owner`, `export`, `delete`, `move` — только
владелец-аккаунт с кодом не старше 10 минут; со стороны сервиса — оператор по обращению (перевыпуск ссылки, смена владельца, удаление).

## 3. Таблица «роль × действие»

Источник правды — `lib/authz/can.test.ts` (все комбинации, 17 + 8 + 7 строк). Кратко:
✓ можно · O войдите как владелец · R код ещё раз · G нужен break-glass · — нельзя.

**Семья**

| Роль | read | record | edit | pay | settings | manage_links | manage_members | transfer_owner | export | delete | move | view_access_log |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ссылка семьи | ✓ | ✓ | ✓ | ✓ | O | O | O | O | O | O | O | O |
| владелец, код свежий | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| владелец, код старше 10 мин | ✓ | ✓ | ✓ | ✓ | ✓ | R | R | R | R | R | R | ✓ |
| редактор | ✓ | ✓ | ✓ | ✓ | O | O | O | O | O | O | O | O |
| читатель | ✓ | — | — | — | O | O | O | O | O | O | O | O |
| центр: администратор (своя семья с `archive_consent`) | ✓ | — | — | — | — | — | — | — | — | — | — | — |
| центр: волонтёр (своя семья) | ✓ | ✓ | — | — | — | — | — | — | — | — | — | — |
| оператор | — | — | — | — | — | ✓ | — | ✓ | — | ✓ | — | — |
| суперадмин | G (✓ с грантом) | — | — | — | — | ✓ | — | ✓ | — | ✓ | — | — |
| system | ✓ | ✓ | ✓ | — | — | — | — | — | — | ✓ | ✓ | — |

Чужая семья — `—` у всех ролей семьи и центра.

**Организация** (своя): администратор — `org_view`, `org_archive`, `org_manage`; волонтёр — `kiosk`, `org_archive`. Остальные — нет
(`ADMIN_PIN` не открывает центр, `CENTER_PIN` не открывает киоск — как после А1е).

**Сервис:** суперадмин — всё; оператор — `service_view`, `service_manage`, `refund` (без `lab` — «Лаборатория» админки, Ф2); остальные — нет.

## 4. Как добавить действие или ручку

1. Действие — в нужный список `lib/authz/types.ts` (комментарий — что это).
2. Правило — в `lib/authz/can.ts` (опасное — ещё и в `DANGEROUS`).
3. Столбец — в каждой строке таблицы `lib/authz/can.test.ts` (тест «таблица полная» упадёт, если забыть) и строка в §3 здесь.
4. Ручка семьи: `requireFamily(token, "<действие>")`; опасное — `requireFamilyDanger(token, "<действие>")` (ссылки мало);
   из кабинета без ссылки — `requireMemberAction(familyId, "<действие>")`. Ошибки — `errorResponse` (знает `AuthzError`).
   Центр / киоск: `requireCenterApi("<действие>")`, `requireKioskApi("<действие>")`; админка — `requireActor("staff", need)`.
5. Новая ручка `app/api/**/route.ts` без вызова authz упадёт в `lib/authz/routes.test.ts`: либо проверка, либо запись в список с причиной.
6. Меняется поведение (кому-то стало можно или нельзя) — за флагом `authz_v1` и строка в DECISIONS.

## 5. Сотрудники: сегодня PIN, дальше — учётные записи (А5)

Сегодня: `ADMIN_PIN` → `superadmin` (через PIN входит только Данил; оператора отдельно нет), `CENTER_PIN` → администратор центра,
`KIOSK_PIN` → волонтёр. Меняются только `lib/authz/actor.ts` и `actorFor()` в `server.ts` — `can()`, ручки и таблица остаются.

| Шаг | Что | Флаг |
| --- | --- | --- |
| 1 | Таблица `staff` (глобальная, ADR 0003 §3): `id`, `email_hmac` + `email_enc` (как `accounts`), `role` operator / superadmin, `totp_secret_enc`, `active` | — (миграция только добавляет) |
| 2 | Вход сотрудника: код на почту через `AuthService` с `realm = staff` + TOTP; сессия `ks_staff` (как `ks_session`, 12 ч, без скольжения) | `staff_login` |
| 3 | `actorFor("staff")`: сессия `ks_staff` → `{ kind: staff.role, staffId, via: "staff" }`; `ADMIN_PIN` остаётся запасным входом суперадмина | `staff_login` |
| 4 | Гранты break-glass — из `break_glass_grants` (срок ≤ 60 мин, `access_log`), а не из cookie `ks_reveal`; `superadmin.grants` — оттуда | `staff_login` |
| 5 | Центр: `orgs`, `org_members` (код на почту, `realm = org`); `actorFor("center")` — по сессии организации, `orgId` из `org_members`; `orgOfSource` → `families.org_id` | `orgs_v1` |
| 6 | Снять `ADMIN_PIN` / `CENTER_PIN` (киоск — PIN остаётся быстрым входом планшета) | отдельный PR «включить» |

## 6. Расхождения и что дальше

- **Волонтёр и архив.** ADR 0003 §2: волонтёру архив не виден; сегодня `KIOSK_PIN` открывает `/kiosk/archive`. В таблице — как сейчас
  (`org_archive` у волонтёра). Сузить — в А5 за флагом (одна строка `VOLUNTEER` в `can.ts` + строка теста).
- **Суперадмин ⊇ оператор.** AUTH.md §7 даёт суперадмину только `read` с грантом; ADR 0003 §2 — «то же, что оператор» + break-glass.
  В коде — по ADR: через `ADMIN_PIN` идут и перевыпуск ссылки, и возврат, и раскрытие.
- **Оператор недостижим** до `staff` (§5): роль в таблице и тестах есть, входа нет.
- **Токен семьи вне authz** в 14 ручках интервью, конвейера и голоса (`DOMAIN` в `routes.test.ts`): проверку делают `lib/interview`,
  `lib/pipeline`, `lib/voice` — перенос в А3-3/4 (границы этого чата их не трогают). Страницы `app/(family)/*` читают семью по токену
  сами (`getFamilyByToken`) — тоже кандидаты на `requireFamilyActor` (S2 / А3).
  **S3a:** server actions семьи (`tree`, `decisions`) — через `familyForAction(token, действие)`; сторож — `routes.test.ts`.
- **Раскрытые семьи в админке.** Страницы `/admin/*` решают «показать имя и тексты» по `adminPrivacy().revealed` — тот же набор, что
  `superadmin.grants`; перевести `canSeeFamily` на `can(actor, read)` — вместе с шагом 4 §5.
- `withFamily(actor, familyId, need, fn)` (ADR 0003 §4, слой 2) — с ключом семьи (ADR 0002), не в этом чате.

## 7. Тесты-сторожа

| Тест | Что держит |
| --- | --- |
| `lib/authz/can.test.ts` | вся таблица §3; все виды `Actor`; закрыто по умолчанию |
| `lib/auth/roles.test.ts` (S1б, без правок) | `can()` S1б = прежние вердикты после делегирования |
| `lib/authz/server.test.ts` | ссылка: нет / неверная / верная — прежние коды и тексты; ссылка — права редактора; опасное по ссылке — 403; `requireFamilyDanger`: владелец свежий / старый код (401) / редактор / не участник; cookie центра, киоска и админки не смешиваются |
| `lib/authz/actor.test.ts` | PIN-cookie → роль; поддельная подпись и срок; гранты `ks_reveal`; одинаковые PIN не открывают чужой раздел |
| `lib/authz/routes.test.ts` | у каждой ручки `app/api` есть проверка (AUTH.md §10 п. 1); ручки с `[token]` / `[familyId]` — через authz; `requireFamily` всегда с действием |
| `app/api/_family/family-api.test.ts`, `app/api/center/_lib/*.test.ts`, `app/api/kiosk/_lib/*.test.ts` | прежние сценарии без правок |
