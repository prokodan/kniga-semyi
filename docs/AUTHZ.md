# Права: lib/authz

Чат S1в, 10.12.2026 (план 3B, строка S1a; первый чат волны А5). Основание — ADR 0003 §2 и §4, `docs/v3/AUTH.md` §7 и §10.
Флаг не нужен: рефакторинг без смены поведения, это доказывают тесты-сторожа (§7).

## 1. Где что

| Файл | Что |
| --- | --- |
| `lib/authz/types.ts` | `Actor`, `Need`, списки действий `FAMILY_ACTIONS` / `ORG_ACTIONS` / `SERVICE_ACTIONS`, `Verdict`, `CENTER_ORG` |
| `lib/authz/can.ts` | `can(actor, need)` — одна чистая функция прав; `familyVerdict` (права внутри семьи), `DANGEROUS`, `VERDICT_MESSAGE` |
| `lib/authz/actor.ts` | сборка `Actor` из cookie по PIN и гранта break-glass — чистые функции под тесты; `orgOfSource` |
| `lib/authz/server.ts` | вход в ручку: `actorFor`, `requireActor`, `authorize`, `allowed`; семья — `requireFamilyActor` (семья целиком), `requireFamilyLink` (Т9: только id — лёгкие ручки интервью, конвейера, голоса), `requireFamilyDanger`, `requireMemberAction`; `AuthzError` |
| `lib/authz/index.ts` | чистая часть для импорта (`@/lib/authz`); сервер — `@/lib/authz/server` |
| `lib/auth/roles.ts` | `can()` S1б — теперь делегат `familyVerdict` (одна таблица правды); имена S1б оставлены для `lib/auth` и экранов |

Кто зовёт: `requireFamily(token, action)` (`app/api/_family/http.ts`) — обёртка над `requireFamilyActor`; `isAdmin()`, `isCenter()`,
`isKiosk()`, `requireCenter*()`, `requireKiosk*()` — над `allowed()`; действия админки «перевыпустить ссылку», «вернуть»,
«показать данные семьи» — `can()` / `requireActor()` с действием.

## 2. Модель

**Actor — кто пришёл.**

| `kind` | Откуда сегодня | Поля |
| --- | --- | --- |
| `link` — ссылка семьи | токен ссылки семьи (`x-family-token`, путь, тело). Т9 (флаг `accounts_v1`): у книги с владельцем — **рассказчик** (`narrator: true`: чтение, запись, правки); без владельца — переходный период, прежние права (Р7) | `familyId`, `narrator?` |
| `member` — участник семьи | аккаунт S1б (флаг `accounts_v1`), `family_members`: по cookie сессии или по **личной ссылке участника** (Т9, `family_tokens` вида `member`) | `familyId`, `role` owner / editor (соавтор) / viewer, `accountId`, `fresh` (код ≤ 10 мин; по личной ссылке — только если вошёл тот же аккаунт) |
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
аккаунт с кодом не старше 10 минут: владелец — все; соавтор (Т9) — `manage_links`, `manage_members`, `export`; со стороны сервиса —
оператор по обращению (перевыпуск ссылки, смена владельца, удаление).

**Т9 (решение Данила 11.12, флаг `accounts_v1`): кто пришёл по ссылке** (`actorForLink` в `lib/authz/server.ts`):
1. личная ссылка участника (`family_tokens.kind = member`, кабинет → «Открыть книгу») — роль этого участника; участника убрали — ссылка
   отозвана (`revokeMemberLinks`), а если строка ещё жива — «ссылка не подходит»;
2. вошёл аккаунт-участник книги — его роль (владелец по ссылке семьи — владелец, соавтор — соавтор, читатель — читатель);
3. иначе ссылка семьи: у книги есть владелец — рассказчик, нет — переходный период (прежние права, включая оплату).
Флаг выключен или вход не настроен — ссылка, как до Т9. Сбой при проверке владельца — рассказчик (закрыто по умолчанию).
`read` есть у каждой роли, до которой можно дойти по действующей ссылке, — для него аккаунт не читается (лёгкие ручки опроса).

## 3. Таблица «роль × действие»

Источник правды — `lib/authz/can.test.ts` (все комбинации, 20 + 8 + 7 строк). Кратко:
✓ можно · O войдите как владелец · R код ещё раз · G нужен break-glass · — нельзя.

**Семья**

| Роль | read | record | edit | pay | settings | manage_links | manage_members | transfer_owner | export | delete | move | view_access_log |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ссылка семьи, книга без владельца (переходный период, Р7) | ✓ | ✓ | ✓ | ✓ | O | O | O | O | O | O | O | O |
| ссылка семьи, у книги есть владелец — **рассказчик** (Т9) | ✓ | ✓ | ✓ | O | O | O | O | O | O | O | O | O |
| владелец, код свежий | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| владелец, код старше 10 мин | ✓ | ✓ | ✓ | ✓ | ✓ | R | R | R | R | R | R | ✓ |
| **соавтор** (editor, Т9), код свежий | ✓ | ✓ | ✓ | O | O | ✓ | ✓ | O | ✓ | O | O | O |
| соавтор, код старше 10 мин | ✓ | ✓ | ✓ | O | O | R | R | O | R | O | O | O |
| **читатель** (viewer, Т10: видит и слушает книгу; экраны оплаты — текст «оплачивает владелец») | ✓ | — | — | O | O | O | O | O | O | O | O | O |
| центр: администратор (своя семья с `archive_consent`) | ✓ | — | — | — | — | — | — | — | — | — | — | — |
| центр: волонтёр (своя семья) | ✓ | ✓ | — | — | — | — | — | — | — | — | — | — |
| оператор (staff support) | — | — | — | — | — | ✓ | — | ✓ | — | ✓ | — | — |
| лаборатория (staff lab, А5-1) | — | — | — | — | — | — | — | — | — | — | — | — |
| суперадмин (PIN или staff superadmin) | G (✓ с грантом) | — | — | — | — | ✓ | — | ✓ | — | ✓ | ✓ (А5-1: «Перевезти семью» с причиной) | — |
| system | ✓ | ✓ | ✓ | — | — | — | — | — | — | ✓ | ✓ | — |

Чужая семья — `—` у всех ролей семьи и центра.

**В2a (#1487, флаг `book_editions`, версия «Полная»): «Внуки спрашивают».** Действия `kin_manage` (ссылка для родных, модерация их вопросов —
владелец книги, в т. ч. с несвежим кодом; у книги без владельца — ссылка семьи, как правки) и `kin_ask` (прислать вопрос). `kin_ask` есть только у
актора `kin` — **ссылки родных** (`kin_links`, своя таблица: токен родных никогда не открывает книгу; в базе — HMAC токена). Ссылка родных не даёт ни
`read`, ни `record`, ни других действий; ссылка семьи и любая роль семьи не дают `kin_ask`. Вход — `requireKinLink(token)` (`lib/authz/server`).

**Участники (Т10, #1099).** Снимает участника **только владелец** (`manage_members`; владельца снять нельзя), выйти из книги может сам любой участник (`read`). Новая ссылка семьи личные ссылки участников **не отзывает** — они стоят на членстве, отзывает их только снятие участника. Приглашение с ролью «читатель» — `family_invites.role = viewer`. Приглашения, принятие, отмена, снятие и выход пишутся в `access_log` (`invite`, `invite_accept`, `invite_revoke`, `member_remove`, `member_leave`; роль — в `resource`, адресов и кодов нет). Экраны оплаты и покупок (`/checkout`, `/plan`, `/lang`, допы) для ролей без `pay` показывает `payGate` (`lib/authz/server.ts`): текст «оплату делает владелец книги», без кнопок.

**Смена роли участника (А5-2, #1112, флаг `accounts_v1`).** Владелец меняет роль участника книги «соавтор ↔ читатель» **без снятия и нового приглашения**
(`AuthService.setMemberRole`, действие `manage_members`, свежий код не нужен; владельца и себя менять нельзя; тот же роль — отказ «без изменений»). Роль читается из
`family_members` при каждом заходе, поэтому личная ссылка участника и вход по коду начинают действовать по новой роли сразу. Запись в `access_log`:
`member_role`, `actor_kind = family`, `resource = role:<было>-><стало>` (семья видит её в «Журнале доступа» кабинета).

**Читатель на страницах (А5-2, #1108).** Кроме экранов оплаты, читатель не видит и кнопок правки: древо (`/f/<ссылка>/tree`), «Имена» (словарь — только просмотр),
«Решения» и страница раздела книги строятся через `pageCapabilities(canWriteHere(…))` (`lib/book/view/capabilities.ts`): `canEdit`, `canDecide` и кнопки админских
действий — только при праве `edit`. Серверные ручки правки и раньше закрыты `requireFamily(…, "edit")`; теперь не показывается и сама кнопка.

**Чтение данных семьи при открытом доступе (А5-2, #1120, флаг `staff_v1`).** Пока у суперадмина открыт break-glass, **каждый показ раздела админки с данными семьи**
(`/admin/families`, `/admin/chapters`, `/admin/tales`, `/admin/voice` — только выбранная семья) пишет в `access_log` по одной строке `read` на открытую семью
(`actor_kind = superadmin | operator`, `resource = page:<раздел>`, без причины и содержимого) **до** загрузки данных — агрегация «по странице, не по запросу». Не записалось —
данные скрыты и показана ошибка (`adminPrivacyFor`, `app/admin/_lib/reads.ts`; `lib/privacy/reads.ts`). Семья видит строку в «Журнале доступа» («просмотрел данные
книги в админке при открытом доступе (раздел …)»). Раз в сутки утренняя сводка бота (09:00, `/api/cron/digest`) добавляет блок «Доступ к данным семей за сутки»:
**только числа** — запросов, открытий, просмотров, раскрытий и число разных семей (при малом числе — «<3», `lib/bot/access.ts`); ни почты, ни id, ни имён.

**Передача владения и удаление аккаунта (А2, #1667, флаг `account_nav`, решение Данила 20.12).** Начать передачу — `requireMemberAction(familyId, "transfer_owner")`
(владелец со свежим кодом); получатель — соавтор книги; подтверждает он сам по ссылке из письма (`requireMemberAction(familyId, "read")` + сверка аккаунта в
`AuthService.confirmTransfer`), 7 дней. Одна транзакция: прежний владелец → соавтор, получатель → владелец; журнал `owner_transfer_ask` / `owner_transfer` /
`owner_transfer_cancel` (короткие id, без почт) — виден владельцу. Удаление аккаунта: владельцу книги — отказ; иначе `member_leave` в каждую книгу, заказы
обезличенно, `account_delete` (без семьи). Таблица ролей §3 не менялась.

**Организация** (своя): администратор — `org_view`, `org_archive`, `org_manage`; волонтёр — `kiosk`, `org_archive`. Остальные — нет
(`ADMIN_PIN` не открывает центр, `CENTER_PIN` не открывает киоск — как после А1е).

**Сервис:** суперадмин — всё (А5-1: ещё `approve_grant` — подтвердить break-glass, `staff_manage` — сотрудники, `platform_manage` —
провайдеры и регион по стране); оператор — `service_view`, `service_manage`, `refund` (без `lab` — «Лаборатория» админки, Ф2);
лаборатория (А5-1) — `service_view`, `lab`; остальные — нет. Центр через staff (роль `center`) — как администратор центра по `CENTER_PIN`.

## 4. Как добавить действие или ручку

1. Действие — в нужный список `lib/authz/types.ts` (комментарий — что это).
2. Правило — в `lib/authz/can.ts` (опасное — ещё и в `DANGEROUS`).
3. Столбец — в каждой строке таблицы `lib/authz/can.test.ts` (тест «таблица полная» упадёт, если забыть) и строка в §3 здесь.
4. Ручка семьи: `requireFamily(token, "<действие>")` (или `requireFamilyLink(token, "<действие>")`, если нужна не семья, а только её
   id); опасное — `requireFamilyDanger(token, "<действие>")` (ссылки мало);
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

**А5-1 (11.12, флаг `staff_v1`, в Production выключен) — сделано:** шаги 1–4 иначе, чем в таблице выше: отдельного realm `staff` и TOTP
нет — сотрудник входит **обычным кодом на почту** (`lib/auth`, сессия `ks_session`, нужен `accounts_v1`), админка узнаёт его по
HMAC почты аккаунта в `staff` (миграция `20261212140000`; роли `superadmin` / `support` / `lab` / `center`). `actorFor("staff")`:
сотрудник → роль (`lib/staff/types.ts` `staffActor`), иначе запасной PIN (`ADMIN_PIN_FALLBACK=off` снимает); как только в `staff` есть
активный суперадмин, PIN семьи не раскрывает (`pinActorUnderStaff`). Гранты суперадмина — из `break_glass_grants`
(`lib/staff/breakglass.ts`: запрос → подтверждение другим суперадмином, один — сам через 10 мин → 60 мин; журнал — до открытия).
`actorFor("center")` — PIN центра или сотрудник с ролью `center`. «Лаборатория» — только по праву `lab` (`isLab()`). Экраны:
`/admin/staff`, `/admin/access`, `/admin/providers`, правка в `/admin/regions`, «Перевезти семью» в карточке семьи.

## 6. Расхождения и что дальше

- **Волонтёр и архив.** ADR 0003 §2: волонтёру архив не виден; сегодня `KIOSK_PIN` открывает `/kiosk/archive`. В таблице — как сейчас
  (`org_archive` у волонтёра). Сузить — в А5 за флагом (одна строка `VOLUNTEER` в `can.ts` + строка теста).
- **Суперадмин ⊇ оператор.** AUTH.md §7 даёт суперадмину только `read` с грантом; ADR 0003 §2 — «то же, что оператор» + break-glass.
  В коде — по ADR: через `ADMIN_PIN` идут и перевыпуск ссылки, и возврат, и раскрытие.
- ~~**Оператор недостижим** до `staff`~~ — А5-1: роль `support` в `staff` (флаг `staff_v1`).
- ~~**Токен семьи вне authz** в 14 ручках интервью, конвейера и голоса~~ — **Т9 (#1016 п. 6):** все 14 через `requireFamilyLink`
  (`welcome` — `requireFamilyActor`); список `DOMAIN` в `routes.test.ts` пуст, сторож падает на ручке, которая читает токен семьи
  (`x-family-token` / `familyToken`) без authz. Доменный слой проверяет ссылку ещё раз, как раньше. `/api/stories/:id/process`:
  не-ссылку (служебный токен `system:<семья>`, CRON_SECRET) сверяет с семьёй истории домен (`familyMatchesToken`).
  Страницы `app/(family)/*` читают семью по токену сами (`getFamilyByToken`) — кандидаты на `requireFamilyActor` (S4b).
- **Т9 (#1016 п. 5):** `POST /api/auth/code` `claim` — ссылка через `requireFamilyActor(token, "read")`.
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
| `lib/authz/routes.test.ts` | у каждой ручки `app/api` есть проверка (AUTH.md §10 п. 1); ручки с `[token]` / `[familyId]` и все, что читают токен семьи, — через authz (Т9: `DOMAIN` пуст); `requireFamily` / `requireFamilyLink` / `requireFamilyActor` всегда с действием |
| `lib/authz/server.test.ts` (Т9) | флаг выключен — ссылка как раньше; книга без владельца — оплата по ссылке есть; с владельцем — рассказчик (оплата 403 `need_owner`); вошёл владелец / соавтор / чужой; личная ссылка участника — роль, свежесть кода только у того же аккаунта, снятый участник — 403 |
| `app/api/_family/family-api.test.ts`, `app/api/center/_lib/*.test.ts`, `app/api/kiosk/_lib/*.test.ts` | прежние сценарии без правок |
