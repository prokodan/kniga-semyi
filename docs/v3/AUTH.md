# v3 — вход, сессии, роли

Чат 3B, 09.12.2026. Часть `docs/v3/SPEC.md`. Уточняет ADR 0003 §3–§4 и ADR 0002 §6; решение «вход свой, за портом `Auth`» — `docs/ARCH_PLAN.md` §7, №8.

## 0. Сделано (чат S1б, 10.12, флаг `accounts_v1`, #970)

Решения Данила Р6–Р10 приняты по рекомендациям. Ниже — как сделано и чем отличается от §2–§9 (спецификация ниже не переписана).

| Что | Где | Отличие от спецификации |
| --- | --- | --- |
| Порт входа `AuthService`: `requestCode`, `verifyCode`, `getSession` (скользящая), `logout`, привязка владельца | `lib/auth/service.ts` (чистый, без окружения), формулы — `core.ts`, шифрование поля — `crypto.ts`, роли — `roles.ts`, сервер (cookie, флаг, «кто пришёл») — `server.ts` | класс вместо интерфейса `AuthPort`; `realm` пока один (семьи); `listSessions` / `revokeAll` / «выйти везде» — не сделаны |
| Хранилище: интерфейс `AuthStore` + `MemoryAuthStore`; Kysely — `SqlAuthStore` | `lib/auth/store.ts`, `lib/db/auth/{sql,index}.ts`; область `auth` в `SQL_AREAS` с `prod: true` | новая область сразу на Kysely (`docs/REPOSITORY.md`); без `DATABASE_URL` — локально память, на превью / в проде «вход не настроен» |
| Таблицы | миграция `20261210150000_accounts.sql` | `accounts` вместо `users` (так её ждёт S1а), `auth_sessions`, `auth_codes`, `auth_rate` (лимиты почты и IP вместо `pin_attempts`), `family_members.account_id` вместо `user_id`, `families.owner_claimed_at`; `family_invites`, `family_tokens.user_id / role`, `deletion_requested_at` — не сейчас |
| Почта | `email_hmac = HMAC(AUTH_PEPPER, "email:" + почта)`, `email_enc` — AES-256-GCM, ключ `ACCOUNT_KEY`, AAD — `email_hmac` | имя `email_hmac` вместо `login_hmac`; поля `name_enc`, `ui_locale`, `email_verified_at` не заведены |
| Письма: порт `Mailer`, адаптеры `log` (в лог — «код отправлен на ***@домен») и `dev` (код на экране входа; в Production не включается); шаблоны `login_code`, `owner_claimed` | `lib/mail/{port,index}.ts`, `MAIL_MODE` | провайдера, `mail_log` и остальных шаблонов нет — после юриста |
| Ручки | `POST /api/auth/code` (`purpose`: login / claim / reauth; для claim — `token` ссылки), `POST /api/auth/verify`, `POST /api/auth/logout` | все за флагом (выключен — 404), сверка `Origin` с хостом запроса |
| Экраны | `/login` (`app/(auth)/login`), `/account` (мои книги, выход), `/account/claim/<токен>`; на `/start` — «Ваша почта» с «Позже» и код сразу после создания; на `/f/<токен>` — полоска «Сделать меня владельцем» / «У книги появился владелец» | `app/(auth)` и `app/account` вместо `app/(account)`; экрана «Безопасность» нет |
| Роли и права | `can(actor, need)` — `lib/authz/can.ts` (S1в; `lib/auth/roles.ts` — делегат); на сервере — `requireFamily(token, действие)`, `requireActor`, `requireFamilyDanger` / `requireMemberAction` (`lib/authz/server.ts`, `app/api/_family/http.ts`) | проверки прав только через `lib/authz` (правило — `AGENTS.md`, «Права»); сторож `lib/authz/routes.test.ts`: ручка `app/api` без проверки и без записи с причиной — красный тест; таблица «роль × действие» — `lib/authz/can.test.ts`; опасных действий у семьи в коде пока нет (удаление, экспорт — S2d), проверка готова |

Окружение: `AUTH_PEPPER` (≥ 32 знаков), `ACCOUNT_KEY` (32 байта: 64 hex или base64), `DATABASE_URL` (пулер, `docs/REPOSITORY.md` §4), `MAIL_MODE` (`dev` | `log`; по умолчанию `dev` вне Production, в Production всегда `log`).
Тесты: `lib/auth/*.test.ts`, сценарии порта на памяти и на Kysely + PGlite (`lib/auth/testing/contract.ts`, `lib/db/auth/store.test.ts`), `lib/mail/mail.test.ts`, e2e `e2e/accounts.family.spec.ts`.

### 0г. Вход через Google (чат S1г, 12.12, флаг `accounts_v1`; решение 28.11 — почта и Google, без SMS)

Кнопка «Войти через Google» — на `/login` и `/start` (у поля почты и после создания книги — «Подтвердить через Google»), только если
заданы `GOOGLE_CLIENT_ID` и `GOOGLE_CLIENT_SECRET` (`googleOn()`); `/api/health` → `auth.google`. Настройка — `docs/LAUNCH.md` §4а.
Поставщик — не отдельный адаптер (§2, «внешний поставщик»), а второй способ подтвердить почту в том же `AuthService`.

| Что | Где | Как |
| --- | --- | --- |
| OAuth 2.0 / OIDC, Authorization Code + PKCE (S256) | `lib/auth/google.ts` (чистый), ручки `POST /api/auth/google/start` → `GET /api/auth/google/callback` | без зависимостей: `fetch` + `node:crypto`; scope `openid email`, `prompt=select_account` |
| state, nonce, code_verifier | запечатанная cookie `ks_google` (AES-256-GCM, ключ из `AUTH_PEPPER`), 10 мин, `HttpOnly`, `SameSite=Lax`, path `/api/auth/google`; гасится при возврате | state — за постоянное время; токена ссылки книги в cookie нет (только id книги для claim) |
| redirect_uri | `<origin>/api/auth/google/callback`, origin — `APP_ORIGIN`, адрес сайта (`siteUrl`: прод, превью = staging) или хост `REGION_HOSTS`; вне Production — ещё localhost | другой Host / `x-forwarded-host` — вход не начинается; при возврате redirect_uri запроса = записанному |
| id_token | JWKS Google (кэш по `Cache-Control`, неизвестный kid — перечитать не чаще раза в минуту); RS256, `iss` Google, `aud` = client_id (и `azp`), `exp` (+60 с), `iat`, `nonce`, `email_verified = true` | ответ Google в лог не пишем; в лог — только вид ошибки (`[auth] google: id_token expired`) |
| Аккаунт | `AuthService.signInVerifiedEmail` | почта → `email_hmac` → **тот же аккаунт, что у кода**; нет — новый (+ `account_index`, как у кода) |
| Сессия | как у кода (`ks_session`, 30 / 180 дней), **`reauth_at` пусто** | Google-вход ≠ свежий код: опасные действия (`requireFamilyDanger` / `requireMemberAction`, смена почты) — только кодом на почту |
| Ящик | `touchLogin(…, { mailbox: false })` | «почта не принимает письма» (Т7а) и объединение книг после переезда (А6-2) снимает только код — Google ящик не подтверждает |
| Журнал | `access_log`: `actor_kind = family`, `actor_id` = id аккаунта, `action = login_google`, `family_id` пусто, хэш IP | без почты; в базе региона аккаунта |
| Регионы (#1067) | как у кода: аккаунт другого региона с хостом → сессия в базе региона, 303 на `<хост>/login/continue#<билет>`; регион недоступен — «не работает» | claim книги этого хоста аккаунтом другого региона не делается (как `claim: other_region` у кода) |
| claim | `/start` после создания книги: форма с токеном ссылки → `requireFamilyActor(token, "read")` → id книги в cookie | правило Р8 то же; не вышло — `/account?claim=has_owner | reserved | no_family` |

Почему Google-вход не равен «коду ещё раз»: Google подтверждает, что почта когда-то была проверена, но не что человек сейчас владеет
ящиком (адрес не на Gmail мог смениться владельцем) и не что именно он сейчас за устройством (сессия Google может быть давней).
Опасное (§4) остаётся за свежим кодом в ящик — ровно то, что защищает книгу при украденной сессии Google.

**Т14 (#1171, решение Данила 12.12): кому Google-вход без кода.** Сразу — только там, где Google хозяин почты: `@gmail.com` /
`@googlemail.com` и аккаунты Google Workspace (в id_token есть claim `hd`; так советует сам Google) — `googleOwnsEmail` в
`lib/auth/google.ts`. Для остальных почт `email_verified` значит «проверено когда-то»: ящик (корпоративный адрес ушедшего
сотрудника, освобождённый домен) мог сменить хозяина, и прежний хозяин Google-аккаунта вошёл бы в аккаунт нового хозяина ящика.
Поэтому: первый вход через Google с такой почтой → `signInVerifiedEmail` отвечает `confirm_email` (аккаунта и сессии нет) → ручка
шлёт обычный код на почту (claim книги — тем же кодом, правило Р8) и ставит запечатанную cookie `ks_google_confirm` (AES-256-GCM,
ключ из `AUTH_PEPPER`, 15 мин, `HttpOnly`, path `/`: почта, HMAC Google-аккаунта, `next`) → `/login?google=confirm` (форма сразу
на шаге кода) → верный код на ту же почту (`/api/auth/verify`) → `confirmGoogle`: `accounts.google_sub_hmac` =
`HMAC(AUTH_PEPPER, "google-sub:" + sub)`. Дальше этот Google-аккаунт входит без кода; другой Google-аккаунт с той же почтой —
снова код. Смена почты аккаунта отметку гасит. Открытого `sub` нет ни в базе, ни в cookie. Аккаунт в другом регионе (#1172):
книга этого хоста не привязывается — `/login/continue?claim=other_region` → «Мои книги» объясняют почему.

## 1. Что есть сейчас

| Факт | Где |
| --- | --- |
| Семья входит по ссылке с токеном; в базе — хэш `HMAC-SHA256(TOKEN_PEPPER, токен)`, виды `family` и `kiosk`, отзыв и перевыпуск | `lib/db/token-core.ts`, `lib/db/token-service.ts`, миграция `20261209200000_family_tokens.sql` |
| Токен приходит в пути (8 папок `[token]`) или в заголовке `x-family-token` (34 места); ручки зовут `requireFamily(token)` (21 вызов) | `app/api/_family/http.ts` |
| Почта не собирается: на `/start` есть необязательное поле `contact` — свободный текст до 160 знаков | `app/api/families/route.ts` |
| Админка — `ADMIN_PIN` (cookie `ks_admin`), центр — `CENTER_PIN` (cookie `ks_center`, 12 ч; с флагом `centers_v1` вход только на `/center/aknc`), киоск — `KIOSK_PIN` | `app/admin/ai/_lib/session.ts`, `app/api/center/_lib/session.ts`, `app/api/kiosk/_lib/pin.ts` |
| Лимит перебора: 5 неверных PIN за 10 минут с IP, таблица `pin_attempts` (хэш IP), чистая функция окна `limitFrom` | `app/admin/ai/_lib/attempts.ts` |
| Журнал `access_log` (только добавление) и порт записи | миграция `20261209180000_access_log.sql`, `lib/db/access-log.ts` |
| `Referrer-Policy: no-referrer` на маршрутах с токеном | `lib/security-headers.ts` |
| `AGENTS.md`: «Семья входит по ссылке с токеном… Не добавляй авторизацию» | правило снимается PR-ом Z6 вместе с первым чатом входа |

## 2. Порт

`lib/auth/port.ts` (Z6). Доменный код и ручки знают только порт; таблицы — в адаптере через `lib/db/auth.ts` (правило долга: `.from` только в `lib/db/**`).

```ts
export type Realm = "family" | "org" | "staff";           // чьи аккаунты: семьи, сотрудники центров, сотрудники сервиса
export type CodePurpose = "login" | "claim" | "invite" | "reauth";

export interface AuthPort {
  /** Всегда «принято»: ответ не зависит от того, есть ли аккаунт. Письмо уходит через Mailer. */
  requestCode(i: { realm: Realm; email: string; purpose: CodePurpose; locale: string; ipHash: string; challenge: string }):
    Promise<{ resendAfterSec: number } | { error: "rate_limited"; retryAfterSec: number }>;
  /** Верный код: аккаунт создаётся при первом входе (realm family). Сессия — здесь же. */
  verifyCode(i: { realm: Realm; email: string; code: string; challenge: string; ipHash: string; device: string }):
    Promise<{ session: IssuedSession; userId: string; isNew: boolean } | { error: "wrong" | "expired" | "locked"; left?: number }>;
  getSession(realm: Realm, token: string): Promise<Session | null>;          // null — нет, истекла, отозвана
  listSessions(userId: string): Promise<SessionInfo[]>;
  revokeSession(sessionId: string): Promise<void>;
  revokeAll(userId: string, exceptSessionId?: string): Promise<number>;
  /** Свежесть «код ещё раз» для опасных действий. */
  markReauth(sessionId: string): Promise<void>;
}
export interface Session { id: string; userId: string; realm: Realm; expiresAt: string; reauthAt: string | null }
export interface IssuedSession extends Session { token: string }            // токен — только в cookie, один раз
```

| Адаптер | Когда |
| --- | --- |
| `OwnAuth` (`lib/auth/own.ts`) — свои таблицы, код на почту | прод, staging |
| `MemoryAuth` (`lib/auth/memory.ts`) | тесты, локально без базы; e2e читает код из `MemoryMailer` |
| внешний поставщик (Google OIDC и т. п.) | Google — сделан (S1г, §0г): не адаптер, а второй способ подтвердить почту в `AuthService` (`signInVerifiedEmail`) |

Supabase Auth не используется: аккаунты были бы привязаны к одному проекту Supabase и одному региону (ADR 0001).

### 0б. Почта и безопасность аккаунта (чат S1в, 10.12, флаг `accounts_v1`, #975 · #977 · #978)

| Что | Где | Отличие от спецификации |
| --- | --- | --- |
| Драйвер почты по env: `MAIL_DRIVER=console` (по умолчанию) \| `smtp`; SMTP без зависимостей (`node:net` / `node:tls`), STARTTLS обязателен, сертификат проверяется | `lib/mail/{smtp,transport,index}.ts`, `docs/MAIL.md` | nodemailer не нужен: хватает сценария EHLO → STARTTLS → AUTH → DATA (~250 строк); журнал, повторы и шаблоны свои в любом случае |
| Провайдер по HTTP API — один файл | `lib/mail/http.ts` (`httpTransport`) + `HTTP_PROVIDERS` в `lib/mail/index.ts` | провайдера ещё нет (Р5) |
| Журнал `mail_log`: шаблон, HMAC адреса, статус, код («smtp-421»), без адреса, текста и кода | миграция `20261211160000_mail_security.sql`, `lib/mail/log.ts`, `lib/db/auth/mail-log.ts` | — |
| Повторы: письма без кода при временном отказе — задание `mail.send` (шифртекст в payload); письма с кодом не повторяются | `lib/mail/{deliver,retry}.ts`, `lib/jobs/registry.ts` | в §3 повторов не было |
| Шаблоны `email_change_code` (на старый и новый адрес) и `email_changed` | `lib/mail/port.ts` | — |
| «Мои сессии», «Выйти везде», смена почты | `/account/security`, `app/api/auth/{sessions/[id],logout-all,email-change,email-change/confirm}` | смена почты: два кода (на прежний и новый адрес), заявка привязана к сессии, 5 попыток на пару, 10 минут, одна открытая заявка на аккаунт (таблица `email_changes`); занят ли новый адрес — известно только на втором шаге (`taken`); по успеху остальные сессии отозваны, на прежний адрес уходит `email_changed` |
| Ф9 (#2042, флаг `support_email_change`): прежняя почта недоступна | `/admin/email-change`, `/email-change/{confirm,stop}/[secret]`, `lib/staff/email-change.ts`, таблица `support_email_changes`, задание `auth.support_email` | код только на новый адрес, вводит сам человек; «Это не я» — на прежний; или в кабинете, если вход ещё есть (#2143); подтверждает другой сотрудник; оба — в списке не меньше суток до начала с теми же правами (#2142); не раньше 24 часов; все входы закрываются. Решения и откат — `docs/status/Ф9.md` |
| Опасные действия — только со свежим кодом ≤ 10 мин | `reauth_at` (уже было, S1б); на странице безопасности видно, действует ли код | перевыпуск ссылки семьи владельцем — Т7а (ниже) |
| Т7а (#1037): новая ссылка семьи владельцем | кабинет книги → «Ссылка для родных» (`reissueOwnerLinkAction`, `lib/jobs/cabinet/service.ts` `reissueOwnerLink`): `manage_links` со свежим кодом (`requireMemberAction`), галочка «понимаю»; журнал `access_log` (`reissue_link`) → перевыпуск (все старые ссылки отозваны) → письмо `link_reissued` без ссылки | демо и удаляемая книга — отказ; новая ссылка — в ответе и в «Мои книги» → «Открыть книгу» |
| Т7а (#1036): почта не принимает письма | `accounts.email_bounced_at` по `rejected` (SMTP 5xx на RCPT), `lib/mail/deliver.ts`; предупреждение в `/account` и `/account/security` | письма без кода не шлём; снимается входом по коду, сменой почты, принятым письмом (`docs/MAIL.md` §4) |
| Чистка входа | задание `auth.cleanup` (`27 * * * *`, 40 с), `lib/auth/cleanup.ts` | коды и лимиты — суток; отозванные сессии — 30 суток; `mail_log` — 90 суток; передача владения без подтверждения 7 дней — отменяется (`expired`, журнал; #1670) |

Окружение: `MAIL_DRIVER`, `SMTP_URL`, `MAIL_FROM`, `MAIL_REPLY_TO` (`.env.example`). До настройки SPF / DKIM / DMARC `accounts_v1` в Production не включать.

### 0в. Модель аккаунта (решение Данила, чат Ф2, 11.12)

**Аккаунт = человек (почта) → много книг. Книга = пространство семьи. Доступ к книге — членство.** Это не новая схема,
а правило, по которому читаются §5–§7 (и всё, что строится дальше: приглашения S4a, гостевые ссылки, переезд книги).

| Понятие | Что это | Где в коде |
| --- | --- | --- |
| Аккаунт | один человек = одна почта (`accounts.email_hmac` уникален); вход по коду; в нём столько книг, сколько членств | `lib/auth/service.ts`, `accounts` |
| Книга | пространство одной семьи (`families`): рассказчик, истории, главы, заказы, ссылки | `families`, `lib/db/access` |
| Членство | строка `family_members (family_id, account_id, role)`; у книги ровно один владелец (`family_one_owner`) | `lib/auth/store.ts`, `lib/db/auth/sql.ts` |
| Владелец | `owner`: всё, включая оплату, ссылки, экспорт, удаление (опасное — со свежим кодом) | `can()` — `lib/authz/can.ts` |
| Соавтор | участник с аккаунтом, `editor`: запись, правки, приглашения, новая ссылка, экспорт (со свежим кодом); **без оплаты и удаления** (Т9). Приглашение по почте: код (8 знаков, 7 дней, только к почте приглашённого) → вход → `/account/invite` | `family_invites`, `AuthService.invite` / `acceptInvite`, кабинет книги → «Участники» |
| Рассказчик по ссылке | без аккаунта: ссылка семьи (`family_tokens`, вид `family`; киоск — `kiosk`). Т9: у книги с владельцем — запись, чтение, правки своих историй и написания имён; оплата и остальное — аккаунт. Переходный период: у книги без владельца — прежние права редактора (Р7) | `requireFamily(token, …)`, `actorForLink` (`lib/authz/server.ts`) |
| Личная ссылка участника (Т9, #1081) | кабинет открывает книгу по членству: `family_tokens` вида `member` с `account_id`, токен выводится из id строки (`memberLinkToken`); права — роль участника; убрали — отозвана | `memberLinkToken`, `revokeMemberLinks` (`lib/db/access.ts`) |

Т9 (11.12, флаг `accounts_v1`, решение Данила — `docs/DECISIONS.md`): роли и права — `docs/AUTHZ.md` §3; «Мои книги» → «Открыть книгу» —
личная ссылка участника, «Создать ещё книгу» — внизу списка (−20 % от книги, где вы владелец); карточка книги → «Участники».

Следствия: «Мои книги» (`/account`) — все книги, где у аккаунта есть членство, новыми сверху; чужих книг там нет и быть не
может — список читается только по `account_id` сессии (`myFamilies`). Родственник видит только книги, куда его привязали
или пригласили; роль к чужой книге — `null`. Проверено тестом контракта на памяти и на Kysely (PGlite):
`lib/auth/testing/contract.ts` — «Ф2, модель аккаунта». Расхождения кода с моделью — issues с меткой `auth` из PR Ф2.

## 3. Код на почту

| Параметр | Значение | Почему |
| --- | --- | --- |
| Формат | 6 цифр, `crypto.randomInt` | удобно вводить с телефона; стойкость даёт предел попыток |
| Срок | 10 минут | письмо может идти минуту-две |
| Попытки ввода | 5 на код, затем код гасится (`locked`) | 5 из 10⁶ — перебор бессмысленен |
| Повтор письма | не раньше чем через 60 с; новый код гасит прежний | |
| На почту | ≤ 5 кодов в час, ≤ 10 в сутки | защита чужого ящика от потока писем |
| На IP | ≤ 20 запросов кода в час, ≤ 30 проверок в час | счётчик — как `pin_attempts` (хэш IP) |
| Хранение | `code_hmac = HMAC(AUTH_PEPPER, "code:" + login_hmac + ":" + код)`; открытого кода в базе нет | копия базы не даёт войти |
| Привязка к браузеру | `challenge` — случайная строка в httpOnly-cookie `ks_login` на 15 минут; проверка кода требует её | код, подсмотренный или выманенный, в чужом браузере не сработает |
| Сравнение | за постоянное время (`sameSecret`, `lib/db/token-core.ts`) | |
| Ответ на запрос кода | одинаковый для любой почты | перечислить аккаунты нельзя; «вход = регистрация» |
| Ссылка в письме | нет | почтовые сканеры открывают ссылки и «тратят» вход; magic link из плана 28.11 снят |

Письмо — шаблон `login_code` (`SPEC.md` §4.2). Неверный код: «Код не подошёл. Осталось попыток: N». Истёк: «Код устарел — отправим новый?».
Тексты ошибок не различают «нет такого аккаунта» и «неверный код».

Ручки (`app/api/auth/*`, `dynamic = "force-dynamic"`, только POST + JSON, проверка заголовка `Origin`):

| Ручка | Тело | Ответ |
| --- | --- | --- |
| `POST /api/auth/code` | `{ email, purpose, next? }` | 202 `{ resendAfterSec }` всегда; 429 при лимите |
| `POST /api/auth/verify` | `{ email, code }` | 200 + cookie сессии, `{ next }`; 401 `{ error, left }` |
| `POST /api/auth/logout` | — | 204, сессия отозвана |
| `GET /api/auth/sessions`, `DELETE /api/auth/sessions/<id>`, `POST /api/auth/logout-all` | — | для `/account/security` |

Страница `/login` (`app/(account)/login/page.tsx`): одно поле «Почта» → экран шести цифр (`inputmode="numeric"`, `autocomplete="one-time-code"`),
крупно, кнопка ≥ 48 px; параметр `next` — только свой путь (правило как у `backPath` в `app/legal/[doc]/page.tsx`).

## 4. Сессии

| Параметр | Значение |
| --- | --- |
| Токен | 32 случайных байта; в базе `token_hash = HMAC(AUTH_PEPPER, "session:" + токен)` — тот же приём, что у `family_tokens` |
| Cookie | `ks_session`; `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, без `Domain` (только хост региона) |
| Срок | 30 дней скользящая (продление не чаще раза в час — как `TOUCH_EVERY_MS`), предел 180 дней от входа (Р10) |
| «Код ещё раз» | для удаления, экспорта, смены почты, перевыпуска ссылок, приглашений, смены владельца: `reauth_at` не старше 10 минут |
| CSRF | `SameSite=Lax` + все изменения только POST / DELETE с JSON + сверка `Origin` с `APP_ORIGIN` |
| Отзыв | «Выйти», «Выйти везде», смена почты (все сессии, кроме текущей), удаление аккаунта |
| Что видит человек | «iPhone · Safari, вошли 03.02, были сегодня» — `device` из короткого разбора User-Agent; полный User-Agent и IP не храним (IP — хэшем) |
| Другие области | `ks_center` (сотрудник центра), `ks_admin` (сотрудник сервиса) — свои cookie и свои таблицы сессий по `realm`; сессии не пересекаются |

Сессии без состояния (подписанный токен без базы) отвергнуты: нельзя отозвать.

## 5. Схема данных

Региональная база (рядом с семьями). Миграции только добавляют; каждой таблице — `grant all … to service_role` и `enable row level security` (`AGENTS.md`).
Отличие от наброска ADR 0003 §3: `login_hmac` — `text` (64 hex), как `family_tokens.token_hash`, а не `bytea`.

```sql
create table public.users (                          -- аккаунты семей и сотрудников центров (realm family | org)
  id uuid primary key default gen_random_uuid(),
  login_hmac text not null unique,                   -- HMAC-SHA256(AUTH_PEPPER, "login:" + lower(trim(почта)))
  email_enc text not null,                           -- шифртекст формата ADR 0002 §3 («v1.<версия>.<nonce>.<шифртекст>»)
  name_enc text,                                     -- как обращаться; необязательно
  ui_locale text not null default 'ru',
  email_verified_at timestamptz, email_bounced_at timestamptz,
  created_at timestamptz not null default now(), last_login_at timestamptz, deleted_at timestamptz
);
create table public.auth_codes (
  id uuid primary key default gen_random_uuid(),
  realm text not null check (realm in ('family','org','staff')),
  login_hmac text not null, code_hmac text not null, challenge_hmac text not null,
  purpose text not null check (purpose in ('login','claim','invite','reauth')),
  family_id uuid,                                    -- для claim: какую книгу привязываем
  attempts int not null default 0,
  created_at timestamptz not null default now(), expires_at timestamptz not null, used_at timestamptz,
  ip_hash text
);
create index auth_codes_login_time on public.auth_codes (login_hmac, created_at desc);
create table public.auth_sessions (
  id uuid primary key default gen_random_uuid(),
  realm text not null, user_id uuid not null references public.users(id) on delete cascade,
  token_hash text not null unique,
  device text, ip_hash text,
  created_at timestamptz not null default now(), last_seen_at timestamptz, reauth_at timestamptz,
  expires_at timestamptz not null, revoked_at timestamptz
);
create index auth_sessions_user on public.auth_sessions (user_id) where revoked_at is null;
create table public.family_members (                 -- ADR 0003 §3
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null check (role in ('owner','editor','viewer')),
  invited_by uuid, created_at timestamptz not null default now(),
  primary key (family_id, user_id)
);
create unique index family_one_owner on public.family_members (family_id) where role = 'owner';
create table public.family_invites (                 -- после первой оплаты (S4a)
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  role text not null check (role in ('editor','viewer')),
  login_hmac text not null, created_by uuid not null,
  created_at timestamptz not null default now(), expires_at timestamptz not null,   -- 7 дней
  accepted_at timestamptz, revoked_at timestamptz
);
alter table public.family_tokens add column user_id uuid;         -- личный токен участника (kind = member)
alter table public.family_tokens add column role text;            -- editor | viewer для kind guest / member; null — по виду
alter table public.families add column owner_claimed_at timestamptz, add column deletion_requested_at timestamptz;
```

- `TOKEN_KINDS` (`lib/db/token-core.ts`) пополняется: `family`, `kiosk` + `guest`, `member`. `owner` из ADR 0002 §6 не вводим: владение — это `family_members`, а не вид ссылки.
- Счётчик по IP — существующая `pin_attempts` с новыми областями `login_code`, `login_verify` (тип `PinScope`); `limitFrom` переезжает в `lib/auth/rate.ts`.
- Чистка: `auth_codes` старше суток и истёкшие `auth_sessions` — задание реестра (после А2б; до него — шаг в `/api/cron/kick`).
- Глобальная часть (появляется с А2г, без ПД): `login_index(login_hmac text, region text, primary key (login_hmac, region))` — куда отправить человека с глобального `/login`.
  `AUTH_PEPPER` один на все регионы, иначе индекс не сойдётся. **Юристу:** `HMAC(почта)` и «id семьи → регион» как ПД (уже в `docs/ARCH_PLAN.md` §8).
- Шифрование `email_enc`, `name_enc`: ключ аккаунтов региона через порт `Kms` (ADR 0001 §2.4). До первого чата А4 — `lib/crypto/field.ts`
  (AES-256-GCM, `node:crypto`, формат ADR 0002 §3) с ключом из `ACCOUNT_KEY`; с появлением `Kms` меняется только источник ключа.
- Сотрудники сервиса — `staff` в глобальной части (ADR 0003 §3), `realm = staff`, после кода — TOTP. Это волна А5; до неё `ADMIN_PIN`.

## 6. Привязка существующих семей к аккаунту

| Случай | Что происходит |
| --- | --- |
| Новая семья, почта на `/start` | код сразу после создания; ввёл — `owner`; «Позже» — владельца нет, баннер «Сохраните книгу в аккаунт» на `/f` |
| Старая семья, открыта по ссылке `family` | баннер → почта → код (`purpose = claim`, `family_id` из токена) → `owner`, если владельца нет |
| У книги уже есть владелец | привязка по ссылке закрыта: «У книги есть владелец. Попросите его пригласить вас» (после S4a — приглашение) |
| Книга оплачена, владельца нет | владельцем может стать только почта плательщика (`orders.payer_login_hmac`); другой адрес → письмо плательщику «подтвердить» |
| В `families.contact` — почта | первые 30 дней после включения флага привязка предлагается этой почте; остальным — «код отправлен на адрес, указанный при создании» |
| Семья киоска или центра | та же привязка по ссылке вида `kiosk`; `org_id` и права центра сохраняются |
| Спор «это моя книга» | оператор меняет владельца действием с кодом причины `support_request` и записью в `access_log`; обоим — письмо `security_notice` |

Порядок приоритета (Р8): почта плательщика → почта из контакта → первый вошедший. После привязки 14 дней всем, кто открывает книгу по ссылке,
виден баннер «У книги появился владелец: d•••@g•••.com. Это не вы? Напишите нам». В `access_log` — `actor_kind = family`, `action = claim`.

Что не делаем: автоматического слияния аккаунтов и переноса книги между почтами без кода на обе.

## 7. Роли и права

Роли — из ADR 0003 §2. Права проверяет одна чистая функция `can(actor, need, family)` в `lib/authz/can.ts`, покрытая таблицей тестов «роль × действие»;
вход в ручку — `requireActor(req)` в `lib/authz/actor.ts`. `requireFamily(token)` остаётся тонкой обёрткой над ними, чтобы 21 вызов не переписывать разом.

```ts
export type Actor =
  | { kind: "family"; familyId: string; role: "owner" | "editor" | "viewer"; via: "session" | "link"; userId?: string; tokenId?: string }
  | { kind: "org"; orgId: string; role: "org_admin" | "volunteer"; userId?: string }
  | { kind: "operator" | "superadmin"; staffId: string; grantId?: string }
  | { kind: "system"; job: string };
export type Need = "read" | "record" | "edit" | "pay" | "manage_links" | "manage_members" | "export" | "delete" | "view_access_log" | "move";
```

| Действие (`Need`) | owner | editor | viewer | ссылка `family` | ссылка `guest` | центр (своя организация) | оператор | суперадмин с грантом |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `read` (книга, голос, PDF) | ✓ | ✓ | ✓ | ✓ | ✓ | архив — только с `archive_consent` | — | ✓, каждое чтение в журнал |
| `record`, `edit` | ✓ | ✓ | — | ✓ | — | волонтёр — свою сессию | — | — |
| `pay` | ✓ | ✓ | — | ✓ | — | по счёту организации | — | — |
| `manage_links`, `manage_members` | ✓ + код | — | — | — | — | — | перевыпуск на контакт семьи, без показа | — |
| `export`, `delete`, `move` | ✓ + код | — | — | — | — | — | запуск удаления по обращению | — |
| `view_access_log` | ✓ | — | — | — | — | — | — | — |

Как входят остальные роли:

| Роль | Сейчас | После |
| --- | --- | --- |
| Центр: администратор, волонтёр | `CENTER_PIN`, `KIOSK_PIN` | код на почту, `realm = org`, `org_members` — волна А5 (`orgs`); PIN киоска остаётся как быстрый вход на планшете |
| Оператор, суперадмин | `ADMIN_PIN` | `staff` + код на почту + TOTP — волна А5; break-glass по ADR 0003 §5 |
| `system:<задача>` | `CRON_SECRET`, `systemToken` | без изменений |

## 8. Регионы

- Запрос кода и проверка идут на хосте региона: `/login` глобального хоста считает `login_hmac`, читает `login_index` и перенаправляет (307) на
  `kz.<домен>/login` или `eu.<домен>/login`. Нет записи — новый человек: регион по стране из `/start` или по заголовку страны (`geoCountry`, ADR 0001 §2.5).
- Сессия действует на одном хосте региона. Книги аккаунта в другом регионе кабинет показывает строкой «Книга хранится в: …, открыть» → вход там ещё раз.
- До А2г регион один — `login_index` не нужен; код пишется так, чтобы адрес хоста входа приходил из одной функции `loginOrigin(loginHmac)`.
- Семьи `region = RU`: аккаунт создаётся там, где сейчас лежит семья (`eu1`); оплата закрыта (решение №7).

## 9. Что меняется в коде

| Файл | Что | Зона |
| --- | --- | --- |
| `AGENTS.md` | снять «Не добавляй авторизацию», добавить «вход — только через `lib/auth` и `lib/authz`» | Z6 |
| `lib/authz/{actor,can,index}.ts` + `can.test.ts` | `Actor`, `Need`, `can`, `requireActor`; `requireFamily` → обёртка | Z6 (первый чат А5) |
| `lib/auth/{port,own,memory,rate,index}.ts`, `lib/db/auth.ts`, `lib/crypto/field.ts` | порт, адаптеры, лимиты, таблицы | Z6 |
| `supabase/migrations/<дата>_auth.sql`, `<дата>_family_members.sql` | §5 | Z6 |
| `app/api/auth/*`, `app/(account)/login`, `app/(account)/account/*` | ручки и экраны | новая зона «кабинет» — назначить владельца |
| `app/api/families/route.ts`, `app/(family)/start/*` | поле «Ваша почта», код после создания | Z1 / Z6 |
| `lib/db/token-core.ts`, `token-service.ts` | виды `guest`, `member`; `user_id`, `role` | Z6 |
| `lib/security-headers.ts` | `/account/:path*`, `/login` → `no-referrer`, `X-Robots-Tag: noindex` | Z6 |
| `lib/env.ts`, `.env.example`, `app/api/health/route.ts` | `AUTH_PEPPER`, `ACCOUNT_KEY`, `APP_ORIGIN`; раздел `auth` в health | Z6 |
| `lib/flags/registry.ts` | `auth_login`, `account` | Z6 |

## 10. Проверки перед включением (аудит вторым ревьюером, S3a)

1. Таблица «роль × действие» из §7 совпадает с `can.test.ts` и с фактическими ручками: ни одной ручки семьи без `requireActor`.
2. Перебор: 6-й неверный код гасит код; лимиты по почте и по IP срабатывают; код из одного браузера не входит в другом.
3. Ответы и время ответа `POST /api/auth/code` одинаковы для существующей и новой почты.
4. В журналах, `mail_log`, `access_log`, боте и ошибках нет почт, кодов, токенов сессий.
5. Отзыв: «Выйти везде» и смена почты гасят сессии немедленно; удалённый участник теряет личный токен.
6. Привязка: книга с владельцем не привязывается по ссылке; оплаченная — только почтой плательщика.
7. Cookie: `HttpOnly`, `Secure`, `SameSite=Lax`, без `Domain`; запрос с чужим `Origin` отклоняется.
8. e2e (Playwright, `MemoryMailer`): создание книги → код → кабинет → выход → вход → «Позже» → привязка по ссылке.
