# Запуск SaaS в проде на демо-оплате (12.12) — runbook для Данила

Чат Л1 (11.12). Цель: сайт на своём домене `.com` (домен в Cloudflare, сайт на Vercel), почта — Resend по SMTP с поддомена
`mail.<домен>`, в Production включены `accounts_v1`, `payments_v2`, `staff_v1`, `jobs_v2`, `jobs_heavy`, `landing_v3`, `files_enc`
(+ `kiosk_show_v2`, если слит чат К1). `regions_v1` — позже. Оплата — демо (`PAY_PROVIDER=demo`, денег нет).

Ниже `<домен>` — купленный домен без `https://`, например `kniga-semyi.com`. Значения секретов в этот файл, PR, чаты и
скриншоты **не попадают**: генерируете у себя в терминале → сразу в менеджер паролей → оттуда в Vercel.

## 0. Пять главных строк

1. **`FAMILY_KEK` — сначала в менеджер паролей, потом в Vercel.** Потеряли после перешифровки — файлы семей не читаются никогда.
2. **`APP_ORIGIN=https://<домен>` и все новые секреты — только в окружении Production** (галочки Preview / Development снять).
3. **В `FLAGS_ON` нужен `jobs_v2`** — без него `jobs_heavy` молча не работает (`heavyOn = jobs_heavy && jobs_v2`), а письма не повторяются.
4. **Порядок:** DNS и почта → env → Redeploy → `/api/health` → `launch.summary` «готов к запуску: да» → `FLAGS_ON` → Redeploy → `launch-check` → перешифровка.
5. **`files_enc` после перешифровки лучше не выключать** (Т13, #1146): ссылки на зашифрованные файлы теперь и при выключенном флаге идут через приложение (формат — по заголовку файла), но при потере `FAMILY_KEK` они не откроются (§8).

## 1. Карта шагов

| # | Где | Что | Сколько ждать |
| --- | --- | --- | --- |
| 1 | Cloudflare | купить домен, почта `help@` (Email Routing) | 5–15 мин |
| 2 | Vercel | домен + `www`, основной — `<домен>`; записи DNS → в Cloudflare | 5–30 мин (DNS, сертификат) |
| 3 | Resend | домен `mail.<домен>`, SPF / DKIM / DMARC, проверка, SMTP-ключ | 5–30 мин |
| 4 | Терминал → менеджер паролей | новые секреты | 5 мин |
| 5 | Vercel Env (Production) | переменные §5 **без** `FLAGS_ON` → Redeploy → `/api/health` | 5 мин сборка |
| 6 | Vercel Env | `FLAGS_ON` → Redeploy; Supabase SQL — тик (`jobs_v2`) | 5 мин |
| 7 | GitHub Actions | `launch-check` (prod), руками — вход и книга | 10 мин |
| 8 | GitHub Actions | `files-reencrypt` prod: подсчёт → шифрование | 10–30 мин |

## 2. Cloudflare

### 2.1 Покупка

1. dash.cloudflare.com → слева **Domain Registration → Register Domains** → поиск `<домен>` → **Purchase** → контакты (WHOIS
   скрыт по умолчанию) → оплата → **Complete purchase**. Автопродление — включено (на странице домена **Auto-renew: On**).
2. Домен сразу появляется в **Websites** (зона создана, записей нет). Регистратор Cloudflare работает только с DNS Cloudflare —
   NS менять не нужно.

### 2.2 Почта для ответов `help@<домен>` (Email Routing)

Письма просят «ответьте на это письмо» — `MAIL_REPLY_TO` должен быть живым ящиком.

1. Websites → `<домен>` → слева **Email → Email Routing** → **Get started / Enable Email Routing**.
2. **Destination addresses → Add** — ваша почта (Gmail) → подтвердить по письму.
3. **Routing rules → Create address**: `help` → действие **Send to an email** → ваша почта. Так же `dmarc` (отчёты DMARC, §4.3).
4. Cloudflare сам добавит записи MX и SPF **на `<домен>`** (не на `mail.<домен>`) — так и нужно: отправка идёт с поддомена,
   записи не пересекаются.

### 2.3 DNS для сайта (записи, которые попросит Vercel)

Websites → `<домен>` → **DNS → Records → Add record**. Значения — **ровно те, что покажет Vercel в §3** (у проекта они бывают свои,
например A `216.198.79.1` или `76.76.21.21`, CNAME `…vercel-dns….com`).

| Type | Name | Content | Proxy status | TTL |
| --- | --- | --- | --- | --- |
| A | `@` | IP из Vercel | **DNS only** (серое облако) | Auto |
| CNAME | `www` | цель из Vercel | **DNS only** (серое облако) | Auto |

**Proxy — выключен** (переключатель «Proxied» → серое «DNS only»): сертификат и CDN — у Vercel; оранжевое облако ломает выпуск
сертификата и даёт двойной кэш. Если Vercel попросит TXT `_vercel` (подтверждение владения) — добавить тоже.

Откат §2: удалить записи A / CNAME — сайт снова только на `*.vercel.app` (домен остаётся вашим).

## 3. Vercel → Domains

1. vercel.com → проект **kniga-semyi** → **Settings → Domains** → **Add Domain** → `<домен>` → **Add**.
2. В окне выбора — **«Add `<домен>` and redirect `www.<домен>` to it»** (рекомендованный вариант): основной — без `www`, `www` → 308 на него.
   Если окна нет — **Add Domain** ещё раз: `www.<домен>` → **Edit** → **Redirect to** `<домен>` (308).
3. У `<домен>` → **Edit** → **Connect to an environment: Production** (не ветка `staging`, не Preview).
4. Против каждого домена будет **Invalid Configuration** с записями — внести их в Cloudflare (§2.3). Через 1–10 мин статус
   **Valid Configuration**, сертификат выпустится сам (значок замка). Проверка: открыть `https://<домен>/api/health` — JSON.
5. **`*.vercel.app` в Vercel не трогать** (не удалять, не перенаправлять): редирект страниц на домен делает код (§5, `APP_ORIGIN`),
   а `/api/*` на старом адресе работают как раньше — по нему ходят pg_cron (Vault `kick_url`), Vercel Cron, уведомления оплаты,
   workflows и уже открытые страницы. Старые QR и ссылки семей (`*.vercel.app/listen/…`, `/f/…`) после запуска уводят на домен
   с тем же путём и query — подпись не привязана к хосту, всё открывается.

Откат §3: Domains → `<домен>` → **Remove** (сайт остаётся на `*.vercel.app`; сначала убрать `APP_ORIGIN` — §8).

## 4. Resend (почта с `mail.<домен>`)

### 4.1 Домен

1. resend.com → **Domains → Add Domain** → Name: **`mail.<домен>`** → Region: **Ireland (eu-west-1)** (ближе к Vercel `fra1`) → **Add**.
2. Resend покажет записи. Быстро — кнопка **Sign in to Cloudflare / Auto configure** (Domain Connect) → **Authorize**. Руками —
   Cloudflare → DNS → **Add record**, имя **без `<домен>`** на конце, Proxy — **DNS only**:

| Type | Name (в Cloudflare) | Content | Priority |
| --- | --- | --- | --- |
| MX | `send.mail` | `feedback-smtp.eu-west-1.amazonses.com` (как в Resend) | 10 |
| TXT | `send.mail` | `v=spf1 include:amazonses.com ~all` (SPF) | — |
| TXT | `resend._domainkey.mail` | длинный ключ `p=…` из Resend (DKIM) | — |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:dmarc@<домен>` (DMARC, §4.3) | — |

   SPF на `send.mail.<домен>` — одна запись (две SPF на одном имени — обе недействительны). На самом `<домен>` SPF свой (Email Routing).
3. **Verify DNS Records** → через 1–30 мин домен **Verified** (все строки зелёные).

### 4.2 SMTP-ключ

1. **API Keys → Create API Key** → Name `kniga-semyi-prod-smtp` → Permission **Sending access** → Domain **`mail.<домен>`** → **Add**.
2. Ключ (`re_…`) показывается один раз → **сразу в менеджер паролей**.
3. Из него — `SMTP_URL=smtp://resend:<ключ>@smtp.resend.com:587` (STARTTLS, порт 587; пользователь — буквально `resend`).
   В ключе только буквы, цифры и `_`; если появится `@`, `:` или `/` — заменить на `%40`, `%3A`, `%2F` (docs/MAIL.md §1).

### 4.3 DMARC

`p=none` первые 1–2 недели: письма не отклоняются, приходят отчёты на `dmarc@<домен>` (Email Routing → ваша почта). Отчёты чистые —
`p=quarantine`, потом `p=reject` (docs/MAIL.md §3 п. 4). DMARC на `_dmarc.<домен>` действует и на поддомен `mail.<домен>`.

Проверка почты (после §6): войти по коду на свою почту → Gmail → **⋮ → Показать оригинал** → `SPF: PASS`, `DKIM: PASS`, `DMARC: PASS`;
ответить на письмо — ответ пришёл на `help@`. Потом mail-tester.com (9–10 из 10).

Откат §4: Vercel → `MAIL_DRIVER=console` (или удалить) → Redeploy. Коды входа в Production на экран не выводятся, поэтому вместе с
почтой выключить и `accounts_v1` / `staff_v1` (§8). Ключ — Resend → API Keys → **Revoke**.

## 4а. Google — «Войти через Google» (чат S1г, по желанию)

Решение 28.11: вход — почта и Google, без SMS. Кнопка появляется на `/login` и `/start` **только когда заданы обе переменные**
`GOOGLE_CLIENT_ID` и `GOOGLE_CLIENT_SECRET` (и включён `accounts_v1`); не задали — всё как раньше, вход кодом на почту.
Почта из Google (`email_verified = true`) входит в **тот же аккаунт**, что и код на эту почту. Опасные действия (удаление, экспорт,
ссылки, участники, смена почты) после входа через Google всё равно просят **свежий код на почту**.

1. **Проект.** https://console.cloud.google.com → сверху выбор проекта → **New project** → имя `kniga-semyi` → **Create** → выбрать его.
2. **Экран согласия.** ☰ → **APIs & Services → OAuth consent screen** (в новой консоли — **Google Auth Platform → Branding**) → **Get started**:
   - **App name:** `Книга семьи`; **User support email:** ваша почта (или `help@<домен>`, если она в Google-аккаунте);
   - **Audience: External** → **Contact information:** ваша почта → согласиться с правилами → **Create**;
   - **Branding:** **App domain → Application home page** `https://<домен>`, **Privacy policy** `https://<домен>/legal/privacy`,
     **Terms of service** `https://<домен>/legal/offer` (если адреса документов другие — взять с сайта, раздел «Документы»);
     **Authorized domains → Add domain** `<домен>` (без `https://`) → **Save**;
   - **Data Access → Add or remove scopes:** отметить только `openid` и `.../auth/userinfo.email` → **Update → Save**
     (это «несекретные» scope — проверка приложения Google для них не нужна);
   - **Audience → Publish app → Confirm** (статус **In production**). В статусе **Testing** войти смогут только адреса из
     **Test users** — для staging этого хватит, для семей — нет.
3. **OAuth client.** **APIs & Services → Credentials → + Create credentials → OAuth client ID** (или **Google Auth Platform → Clients → + Create client**):
   - **Application type: Web application**, **Name:** `kniga-semyi web`;
   - **Authorized JavaScript origins** — не нужны (вход идёт через сервер), оставить пустым;
   - **Authorized redirect URIs → + Add URI** — по строке на каждый адрес сайта, **точно так** (без `/` на конце):
     - `https://<домен>/api/auth/google/callback` — прод;
     - `https://<адрес staging>/api/auth/google/callback` — staging: тот же адрес, что секрет `STAGING_URL`
       (`https://kniga-semyi-git-staging-kniga-semyi-team.vercel.app`);
     - позже, с `regions_v1`: `https://kz.<домен>/api/auth/google/callback` (каждый хост из `REGION_HOSTS`);
   - **Create** → окно с **Client ID** и **Client secret** → оба сразу в менеджер паролей («Google OAuth prod»).
     Секрет показывается один раз; потеряли — **Clients → клиент → Add secret**, старый удалить.
4. **Vercel → Environment Variables:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — **Production** (и отдельно **Preview**, если
   нужен вход через Google на staging: тот же клиент подходит, redirect URI staging уже добавлен) → **Redeploy**.
   Сайт сам выбирает redirect URI по адресу, с которого открыли `/login`, и пускает только адреса из `APP_ORIGIN`, адреса сайта
   (превью = staging) и `REGION_HOSTS`; другой адрес — «Вход через Google сейчас не работает».
5. **Проверка:** `https://<домен>/api/health` → `auth.google: true`; с телефона `/login` → «Войти через Google» → выбрать аккаунт →
   «Мои книги». Ошибка `redirect_uri_mismatch` у Google — адрес в п. 3 не совпал буква в букву (схема, домен, путь).
   Откат — удалить обе переменные → Redeploy (кнопка пропадёт, аккаунты и сессии остаются).
6. **Знак G на кнопке (Т14, #1169).** Кнопка уже по правилам бренда Google (белая, обводка, «Войти через Google»), но знак G — только
   официальный файл, рисовать его нельзя. https://developers.google.com/identity/branding-guidelines → **Download** (набор
   «Sign in with Google» assets) → из архива взять знак G (SVG или PNG, «standard color», на белом) → положить в репозиторий как
   `public/brand/google-g.svg` (или `.png`) → в `app/(auth)/_ui/GoogleButton.tsx` поставить путь в `GOOGLE_G_SRC`
   (`"/brand/google-g.svg"`) → PR. Знак встанет на `/login` и `/start` слева от текста, 20 px.
7. **Почта не на Gmail (Т14, #1171):** первый вход через Google с такой почтой просит один раз код на почту — это нормально, не ошибка.

## 5. Переменные Production (Vercel → Settings → Environment Variables)

Каждую — **Add New → Key / Value → Environments: только Production** (Preview и Development снять) → **Save**. Секрет генерируем
у себя: `openssl rand -hex 32` (32 байта hex) или `openssl rand -base64 48`. **Новые** — значения не те, что в Preview: превью
и прод не должны уметь читать данные друг друга.

| Переменная | Для чего (флаг) | Откуда значение | Новое? |
| --- | --- | --- | --- |
| `APP_ORIGIN` | **адрес сайта** — ссылки в письмах, QR и `/listen`, canonical, sitemap / robots, админка, киоск; редирект `*.vercel.app` → домен | `https://<домен>` (без `/` на конце) | да |
| `PROD_URL` | обратная совместимость: бот, smoke, ai-usage превью → прод | `https://<домен>` — и в Vercel (Production), и в **GitHub → Settings → Secrets → Actions → `PROD_URL`** | заменить |
| `CRON_SECRET` | `jobs_v2` / `jobs_heavy` (тик), `payments_v2` (подпись демо по умолчанию), workflows | уже есть — не менять | нет |
| `AUTH_PEPPER` | `accounts_v1`, `staff_v1` | `openssl rand -hex 32` → менеджер паролей. **После запуска не менять** (все входы и почты аккаунтов — его HMAC) | да |
| `ACCOUNT_KEY` | `accounts_v1`, `staff_v1` (шифрование почт, очередь писем) | `openssl rand -hex 32` → менеджер паролей. После запуска не менять | да |
| `DATABASE_URL` | `accounts_v1`, `payments_v2`, `staff_v1`, `files_enc` (keystore) | Supabase прод → **Connect → Session pooler** (скорее всего уже задан — проверить, не менять) | нет |
| `MAIL_DRIVER` | `accounts_v1` | `smtp` | да |
| `SMTP_URL` | `accounts_v1` | §4.2: `smtp://resend:<ключ>@smtp.resend.com:587` | да |
| `MAIL_FROM` | `accounts_v1` | `Книга семьи <no-reply@mail.<домен>>` | да |
| `MAIL_REPLY_TO` | `accounts_v1` (желательно) | `help@<домен>` (§2.2) | да |
| `FAMILY_KEK` | `files_enc` | `openssl rand -hex 32` → **сначала копия в менеджер паролей (две записи: «KEK prod» и резерв)**, потом Vercel | да |
| `FAMILY_KEK_ID` | `files_enc` | метка ключа, например `prod-1` (смена KEK потом — `prod-2` + `FAMILY_KEK_PREV`, ADR 0002 §2.2) | да |
| `MEDIA_URL_SECRET` | `files_enc` (подпись ссылок `/api/media`) | `openssl rand -base64 48` → менеджер паролей | да |
| `DEMO_PAY_SECRET` | `payments_v2` (необязательно: без него — `CRON_SECRET`) | `openssl rand -hex 32` | да |
| `PAY_PROVIDER` | `payments_v2` | `demo` (или не задавать — по умолчанию demo) | — |
| `ADMIN_PIN` | `staff_v1` — запасной вход, пока нет суперадмина | уже есть | нет |
| `GOOGLE_CLIENT_ID` | `accounts_v1` — «Войти через Google» (по желанию; без пары — кнопки нет) | §4а п. 3: Client ID | да |
| `GOOGLE_CLIENT_SECRET` | `accounts_v1` — «Войти через Google» | §4а п. 3: Client secret → менеджер паролей | да |
| `COMMUNITY_CODES` | `payments_v2` — код общины −15 %; Л3: с ним код АКНЦ сам подставляется семьям по ссылке центра | `akcc:АКНЦ` (без него в Production кодов нет совсем) | да |
| `FLAGS_ON` | все флаги | **на шаге 6**, не раньше (§6) | — |

Не задавать в Production: `MAIL_MODE` (там всегда `log`), `ADMIN_PIN_FALLBACK` (пока в `/admin/staff` нет суперадмина),
`REGION_HOSTS` / `DATA_REGION` / `GLOBAL_*` (`regions_v1` — позже), `HALYK_*` (демо-оплата).

`/api/health` → блок **`launch`**: для каждого флага из `FLAGS_ON` — какие переменные и флаги ему нужны и заданы ли (только имена и
`true` / `false`), `launch.summary` — «готов к запуску: да» или «нет, не хватает: …», `launch.warnings` — желательное.

## 6. Порядок включения

1. **Env** — все строки §5, кроме `FLAGS_ON`. Секреты — из менеджера паролей.
2. **Redeploy:** Vercel → **Deployments** → последняя Production (Current) → **⋮ → Redeploy** (без «Use existing Build Cache» не
   обязательно) → дождаться **Ready**. Новые переменные и редирект `*.vercel.app` (читается при сборке) — только после сборки.
3. **Проверка без флагов:** `https://<домен>/api/health`:
   - `env: "production"`, `launch.site.source: "APP_ORIGIN"`, `launch.site.vercel_app_redirect: true`, `launch.site.prod_url_is_site: true`;
   - `mail.driver: "smtp"` (иначе — в логах Vercel строка `[mail] MAIL_DRIVER=smtp не включён — нет или неверно: …`, имена);
   - `files_enc.mode: "read_only"` (ключи заданы, флаг ещё выключен), `files_enc.missing: []`;
   - `https://kniga-semyi.vercel.app/` → открывается `https://<домен>/`.
4. **FLAGS_ON** (Production) = `accounts_v1,payments_v2,staff_v1,jobs_v2,jobs_heavy,landing_v3,files_enc` (+ `,kiosk_show_v2`, если
   чат К1 слит: флаг есть в `lib/flags/registry.ts`). На время теста семей АКНЦ (Л3, #1185) — ещё `,test_banner` (баннер «Тестовый
   запуск» на книге; после теста убрать из списка → Redeploy). Ссылка для семей — `https://<домен>/start?center=akcc` (её же
   показывает `/center` → «Ссылка-приглашение для семей»); «Сообщить о проблеме» и ссылка центра идут с `accounts_v1`. Если в `/api/health` → `flags_on` уже были флаги — сохранить их в списке.
   → **Redeploy** → **Ready**.
5. **Тик очереди (`jobs_v2`) — сразу, как новая выкладка Current** (docs/JOBS.md §5 шаг 4). Supabase прод → **SQL Editor**:
   ```sql
   select vault.update_secret(s.id, replace(d.decrypted_secret, '/api/cron/kick', '/api/cron/tick'))
     from vault.secrets s join vault.decrypted_secrets d on d.id = s.id where s.name = 'kick_url';
   ```
   (Если `jobs_v2` уже был в `flags_on` до шага 4 — шаг пропустить, он сделан.) Адрес в Vault остаётся `*.vercel.app` — так и надо:
   `/api/*` не редиректятся.
6. `https://<домен>/api/health` → **`launch.summary: "готов к запуску: да"`**, `files_enc.mode: "on"`. Нет — `launch.missing` скажет,
   чего не хватает (имена), → env → Redeploy.
7. **Суперадмин (`staff_v1`):** `/admin` по PIN → **Сотрудники** → своя почта, роль superadmin → выйти → войти кодом на почту.
8. **Проверки** — §7. **Перешифровка** старых файлов — §6.1.

### 6.1 Перешифровка старых файлов (files-reencrypt, prod)

Файлы, записанные до `files_enc`, лежат открытыми; новые шифруются сами. Перешифровка — тем же путём, что новые (ADR 0002 §4).
GitHub → **Actions → files-reencrypt → Run workflow**:

| Прогон | target | apply | scope | Что смотреть в Summary |
| --- | --- | --- | --- | --- |
| 1. подсчёт, живые семьи | `prod` | ☐ | `all` | «открытых» = сколько зашифрует; «ошибок» 0 |
| 2. подсчёт, демо-семьи | `prod` | ☐ | `demo` | то же для демо (питч, показ) |
| 3. шифрование, живые | `prod` | ☑ | `all` | «зашифровано сейчас» = «открытых» из п. 1, «ошибок» 0 |
| 4. шифрование, демо | `prod` | ☑ | `demo` | то же |
| 5. контроль | `prod` | ☐ | `all`, потом `demo` | «открытых» 0 |

Если в Summary «На сайте цели шифрование файлов выключено» — `files_enc` не включился (§6 п. 6). «Не всё: кончились вызовы» —
запустить ещё раз (повтор безопасен: зашифрованные пропускаются). Ошибки — файл остаётся как был, повтор доделает.
После п. 3 открыть с телефона демо-книгу: голос по QR играет, фото видны, PDF скачивается.

## 7. Проверка «после запуска»

GitHub → **Actions → launch-check → Run workflow** → target `prod` (site пусто = секрет `PROD_URL`, поэтому сначала обновить его
на `https://<домен>`; old_url — `https://kniga-semyi.vercel.app`). Только чтение, писем не шлёт. Зелёное:

- адрес — домен, а не `*.vercel.app`; `/api/health` через домен → 200, `env=production`, `launch.ready=true`, `files_enc.mode=on`, `mail.driver=smtp`;
- `/` и `/pricing` на домене → 200; старый адрес → редирект на домен; `/api/health` на старом адресе — 200 без редиректа.

Руками с телефона (iPhone Safari): `https://<домен>` → «Начать» → книга → вход кодом на свою почту (письмо с `mail.<домен>`, не в спаме)
→ демо-оплата → кабинет `/account`. Бот: `/status` — здоровье по новому `PROD_URL`.

## 8. Откат каждого шага

| Шаг | Как откатить | Что останется |
| --- | --- | --- |
| DNS / домен (§2–3) | Vercel Domains → Remove; Cloudflare — удалить A / CNAME | сайт на `*.vercel.app`; **сначала** убрать `APP_ORIGIN` (иначе ссылки в письмах и QR поведут на мёртвый домен) |
| `APP_ORIGIN` (адрес, редирект) | удалить переменную → Redeploy | адрес снова `PROD_URL`, редиректа нет (он временный 307, браузеры не запоминают); вернуть `PROD_URL` в Vercel и GitHub Secrets на `*.vercel.app` |
| Почта (§4) | `MAIL_DRIVER=console` → Redeploy | письма не уходят (в лог), код входа в Production не виден → выключить `accounts_v1` и `staff_v1` |
| `accounts_v1` | убрать из `FLAGS_ON` → Redeploy | `/login`, `/account` исчезают; ссылки семей работают как раньше; аккаунты в базе остаются |
| `staff_v1` | убрать из `FLAGS_ON` → Redeploy | админка по PIN, как было |
| `payments_v2` | убрать из `FLAGS_ON` → Redeploy | старый путь `demo_orders` и прежние цены; заказы в `orders` остаются |
| `jobs_v2` | Vault `kick_url` обратно на `/api/cron/kick` (SQL §6 п. 5 наоборот) + убрать из `FLAGS_ON` → Redeploy | фон прежний (pg_cron); `jobs_heavy` без него тоже выключен |
| `jobs_heavy` | убрать из `FLAGS_ON` → Redeploy | PDF — в запросе кнопки, архив — одним проходом |
| `landing_v3` | убрать из `FLAGS_ON` → Redeploy | на `/` прежний первый экран, `/pricing` и др. — 404, sitemap пуст |
| **`files_enc`** | **до перешифровки (§6.1 п. 3)** — убрать из `FLAGS_ON` → Redeploy | см. ниже |
| перешифровка (§6.1) | обратного прогона нет (и не нужен) | файлы — шифртекст навсегда; читаются, пока заданы `FAMILY_KEK` (+ id) и `DATABASE_URL` |

**`files_enc` — что будет с уже зашифрованными файлами при выключении флага** (Т13, #1146). Ключи остаются заданы → режим `read_only`:
сервер шифртекст **читает** (сборка PDF, экспорт, перешифровка, ИИ-конвейер), новые файлы пишутся открытыми, а ссылка для браузера
на файл с заголовком KSEF идёт через `/api/media` — как при включённом флаге (формат определяет заголовок, а не флаг; открытые файлы
по-прежнему получают прямую ссылку хранилища). Поэтому:
- выключение флага файлы не ломает: аудио, фото, иллюстрации и PDF открываются; за это платим одним запросом за заголовком на файл
  при выдаче ссылки (пачка — по 8 за раз), пока флаг выключен;
- **никогда не удалять и не менять `FAMILY_KEK` / `FAMILY_KEK_ID` / `DATABASE_URL`** без ротации (`FAMILY_KEK_PREV`, workflow `kek-rotate`):
  без KEK шифртекст не читается ни сервером, ни браузером — это потеря данных. Если ключи всё же пропали (задан `MEDIA_URL_SECRET`,
  KEK или `DATABASE_URL` нет), приложение не отдаёт шифртекст как файл: ссылка и чтение дают ошибку «ключи семей не настроены» и тревогу
  (`server:files-enc` в наблюдаемости, строка `[files_enc]` в логе) — вернуть переменные, Redeploy;
- смена `MEDIA_URL_SECRET` — только выданные ссылки `/api/media` (живут ≤ 1 ч) перестают открываться, файлы целы.

## 9. Что важно знать

- **Адрес сайта в коде — одна переменная `APP_ORIGIN`** (`lib/hosting` → `siteUrl()`): превью Vercel — всегда адрес превью (даже если
  `APP_ORIGIN` по ошибке задан и для Preview), дальше `APP_ORIGIN`, без него — `PROD_URL` (как до запуска). От неё: письма
  (`lib/mail/recipient.ts`), QR книги и `/listen` (`lib/book`), canonical / OG / sitemap / robots (`components/site/seo.ts`), ссылки
  админки и киоска (`env.prodUrl()`). Ссылки `/api/media` — относительные: открываются на том же адресе, что и страница (после
  редиректа — домен); PDF-ручка строит адрес от запроса.
- **Редирект `*.vercel.app` → домен** (`canonicalHostRedirects`, `next.config.ts`): только `VERCEL_ENV=production` и только с годным
  `APP_ORIGIN`; страницы — да, `/api/*` и `/_next/*` — нет; временный 307 (откат без кэша браузеров; через неделю на домене — сделать
  308 отдельным PR); query сохраняется. Превью и staging не трогаются.
- **Cookie входа** на `*.vercel.app` и на домене — разные: кто вошёл до запуска на старом адресе, войдёт ещё раз на домене.
- `kiosk_show_v2`: на 11.12 в реестре флагов его нет (чат К1 не слит) — в `FLAGS_ON` не добавлять, пока не появится; неизвестное имя
  в `FLAGS_ON` просто игнорируется, `/api/health` его не покажет.
