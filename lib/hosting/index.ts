// Порт Hosting (ADR 0001 §2.5, А2а): всё, что приложение знает о том, ГДЕ оно запущено, — в одном месте.
// Vercel (`VERCEL_*`, `x-vercel-*`) и контейнер (`APP_*`, `REGION`, заголовок балансировщика) — два адаптера за одним
// набором функций. Остальной код `VERCEL_*` и `x-vercel-*` не читает (проверяет `lib/hosting/hosting.test.ts`).
// Без `server-only`: функции чистые, их зовут и скрипты (`scripts/*`), и тесты. Секретов здесь нет.
//
// Приоритет: переменная контейнера (`APP_ENV`, `APP_ORIGIN`, `APP_COMMIT`, `REGION`) → переменная Vercel → значение по
// умолчанию. На Vercel переменных контейнера нет, поэтому поведение там не меняется.

export type AppEnv = "production" | "preview" | "development";

type Source = Record<string, string | undefined>;

/** Всё, что умеет `.get(имя)`: `Headers`, результат `headers()` из `next/headers`, `Request.headers`. */
export type HeaderReader = { get(name: string): string | null };

function read(src: Source, name: string): string | undefined {
  const v = src[name];
  return v && v.trim() !== "" ? v.trim() : undefined;
}

const APP_ENVS: readonly string[] = ["production", "preview", "development"];

/**
 * Окружение как задано (`APP_ENV`, иначе `VERCEL_ENV`), без нормализации; нет — undefined (локально).
 *
 * #1796: собранный контейнер (`APP_CONTAINER=1` стоит в Dockerfile) с пустым или непонятным `APP_ENV` («prod», «staging») —
 * это production, самое закрытое окружение: иначе опечатка в настройке включила бы все флаги и открыла замки, которые ждут юриста.
 */
export function appEnvRaw(src: Source = process.env): string | undefined {
  const v = read(src, "APP_ENV") ?? read(src, "VERCEL_ENV");
  return read(src, "APP_CONTAINER") === "1" && !APP_ENVS.includes(v?.toLowerCase() ?? "") ? "production" : v;
}

/** production | preview | development (локально, в CI и когда ничего не задано — development; в контейнере — production). */
export function appEnv(src: Source = process.env): AppEnv {
  const v = appEnvRaw(src)?.toLowerCase();
  return v === "production" || v === "preview" ? v : "development";
}

/**
 * Л1 (запуск на домене): origin из строки — `https://домен` (без пути, «/» на конце, query); не адрес — null.
 * http — только для localhost / 127.0.0.1 (локально и в тестах).
 */
export function parseOrigin(v: string | undefined): string | null {
  if (!v) return null;
  let u: URL;
  try {
    u = new URL(v.trim());
  } catch {
    return null;
  }
  const local = u.hostname === "localhost" || u.hostname === "127.0.0.1";
  if (u.protocol !== "https:" && !(u.protocol === "http:" && local)) return null;
  if (u.username || u.password) return null;
  return u.origin;
}

/** Откуда взят адрес сайта: явный `APP_ORIGIN`, адрес превью Vercel, `PROD_URL` (обратная совместимость) или нет. */
export type SiteUrlSource = "APP_ORIGIN" | "preview" | "PROD_URL" | null;

function vercelPreviewUrl(src: Source): string | undefined {
  if (appEnv(src) !== "preview" || !isVercel(src)) return undefined;
  const host = read(src, "VERCEL_BRANCH_URL") ?? read(src, "VERCEL_URL");
  return host ? (host.startsWith("http") ? host : `https://${host}`) : undefined;
}

/** Откуда `siteUrl()` берёт адрес — для /api/health (без самого адреса не нужно: он публичный, но имени достаточно). */
export function siteUrlSource(src: Source = process.env): SiteUrlSource {
  if (vercelPreviewUrl(src)) return "preview";
  if (parseOrigin(read(src, "APP_ORIGIN"))) return "APP_ORIGIN";
  if (appEnv(src) === "preview") {
    const host = read(src, "VERCEL_BRANCH_URL") ?? read(src, "VERCEL_URL");
    if (host) return "preview";
  }
  return read(src, "PROD_URL") ? "PROD_URL" : null;
}

/**
 * Публичный адрес ЭТОГО сайта, без завершающего «/». **Единая переменная адреса сайта — `APP_ORIGIN`** (Л1, 11.12):
 * от неё строятся ссылки в письмах, QR книги и /listen, canonical / Open Graph, sitemap / robots, ссылки админки и киоска,
 * редирект `*.vercel.app` → домен (только Production, `canonicalHostRedirects`).
 *
 * Порядок:
 * 1. превью Vercel — всегда адрес превью (#211: `VERCEL_BRANCH_URL`, иначе `VERCEL_URL`), даже если `APP_ORIGIN` по ошибке
 *    задан и для Preview: иначе QR книги, собранной на превью, вёл бы на прод, где такой главы нет;
 * 2. `APP_ORIGIN` (https-origin; кривое значение пропускается) — прод на домене, контейнер;
 * 3. превью вне Vercel без `APP_ORIGIN` — `VERCEL_BRANCH_URL` / `VERCEL_URL`, если есть;
 * 4. `PROD_URL` — обратная совместимость (прод до домена, скрипты и cron-ручки).
 */
export function siteUrl(src: Source = process.env): string | undefined {
  const preview = vercelPreviewUrl(src);
  if (preview) return preview.replace(/\/+$/, "");
  const origin = parseOrigin(read(src, "APP_ORIGIN"));
  if (origin) return origin;
  if (appEnv(src) === "preview") {
    const host = read(src, "VERCEL_BRANCH_URL") ?? read(src, "VERCEL_URL");
    if (host) return (host.startsWith("http") ? host : `https://${host}`).replace(/\/+$/, "");
  }
  return read(src, "PROD_URL")?.replace(/\/+$/, "");
}

/** Next.js `redirects()` — та же форма, что у `next.config.ts` (без импорта next в чистый модуль). */
export interface HostRedirect {
  source: string;
  has: { type: "host"; value: string }[];
  destination: string;
  permanent: boolean;
}

/**
 * Л1: редирект страниц с `*.vercel.app` на домен — только в Production и только если `APP_ORIGIN` задан и это не сам
 * `*.vercel.app`. Превью (`VERCEL_ENV=preview`) и локально — ничего. `/api/*` и `/_next/*` не трогаем: их зовут cron
 * (Vercel Cron, pg_cron по `PROD_URL`), уведомления оплаты, workflows и уже открытые страницы — им редирект не нужен
 * (POST через редирект многие клиенты не повторяют). Query сохраняет сам Next. Временный (307/302), а не 308: браузеры
 * кэшируют 308 навсегда, и откат (убрать `APP_ORIGIN`) не вернул бы людей на старый адрес; после недели на домене — 308.
 * Читается при сборке (`next.config.ts`): смена `APP_ORIGIN` — только с Redeploy.
 */
export function canonicalHostRedirects(src: Source = process.env): HostRedirect[] {
  if (appEnv(src) !== "production") return [];
  const origin = parseOrigin(read(src, "APP_ORIGIN"));
  if (!origin) return [];
  const host = new URL(origin).hostname;
  if (host.endsWith(".vercel.app") || host === "localhost" || host === "127.0.0.1") return [];
  return [
    {
      source: "/:path((?!api/|_next/).*)",
      has: [{ type: "host", value: ".+\\.vercel\\.app" }],
      destination: `${origin}/:path`,
      permanent: false,
    },
  ];
}

/** Короткий (7 знаков) коммит выкладки — для `/api/health`; нет — «local». */
export function commit(src: Source = process.env): string {
  return (read(src, "APP_COMMIT") ?? read(src, "VERCEL_GIT_COMMIT_SHA"))?.slice(0, 7) ?? "local";
}

/** Регион хостинга (`REGION`, на Vercel — `VERCEL_REGION`, например fra1; в контейнере — kz1 …); нет — «local». */
export function region(src: Source = process.env): string {
  return read(src, "REGION") ?? read(src, "VERCEL_REGION") ?? "local";
}

/**
 * А2г: регион данных, к которому относится ЭТА выкладка (id из lib/regions: eu, kz1, ru1). Задаётся `DATA_REGION`
 * в окружении региона (контейнер kz1 — `DATA_REGION=kz1`); не задан — eu (текущий стек на Vercel). Не путать с
 * `region()` — это площадка хостинга (fra1), а не регион данных.
 */
export function dataRegion(src: Source = process.env): string {
  const v = read(src, "DATA_REGION")?.toLowerCase();
  return v && /^[a-z][a-z0-9]{1,15}$/.test(v) ? v : "eu";
}

/** Выкладка работает на Vercel (есть `VERCEL`); для сообщений и диагностики, не для ветвления логики. */
export function isVercel(src: Source = process.env): boolean {
  return Boolean(read(src, "VERCEL"));
}

/**
 * #1577: заголовки запроса сайта к самому себе (подталкивание тика /api/cron/tick). Превью Vercel может стоять за
 * Deployment Protection — запрос функции к своему адресу без обхода получает 401 от Vercel и до ручки не доходит. Включённый
 * в проекте «Protection Bypass for Automation» Vercel кладёт в окружение `VERCEL_AUTOMATION_BYPASS_SECRET`; с ним —
 * заголовок `x-vercel-protection-bypass`. Нет переменной (прод, контейнер, локально) — пусто. Значение — секрет: не логировать.
 */
export function selfRequestHeaders(src: Source = process.env): Record<string, string> {
  const bypass = read(src, "VERCEL_AUTOMATION_BYPASS_SECRET");
  return bypass ? { "x-vercel-protection-bypass": bypass } : {};
}

/**
 * Заголовки со страной клиента, в порядке проверки. Первым — `GEO_COUNTRY_HEADER` (свой заголовок прокси / балансировщика),
 * дальше: Vercel, Cloudflare, типовые имена nginx/ingress.
 */
export function geoCountryHeaders(src: Source = process.env): string[] {
  const own = read(src, "GEO_COUNTRY_HEADER")?.toLowerCase();
  const known = ["x-vercel-ip-country", "cf-ipcountry", "x-geo-country", "x-country-code"];
  return own ? [own, ...known.filter((h) => h !== own)] : known;
}

/**
 * Страна клиента — двухбуквенный код ISO 3166-1 в верхнем регистре; нет заголовка или значение неизвестно
 * («XX», «T1» у Cloudflare) — null. Заголовок может подделать клиент, если прокси его не затирает, — это подсказка
 * для предзаполнения формы (человек подтверждает), не решение о доступе.
 */
export function geoCountry(headers: HeaderReader, src: Source = process.env): string | null {
  for (const name of geoCountryHeaders(src)) {
    const code = headers.get(name)?.trim().toUpperCase();
    if (code && /^[A-Z]{2}$/.test(code) && code !== "XX" && code !== "T1") return code;
  }
  return null;
}

// ── А2д (флаг jobs_heavy): бюджеты тяжёлых заданий — PDF книги, экспорт больших архивов ──
// На Vercel функция живёт 60 с: тик берёт задания на ≤ 52 с, один шаг тяжёлого задания — ≤ 50 с. В контейнере (kz1, любая ВМ)
// лимита функции нет: хозяин задаёт бюджет шага `JOBS_STEP_BUDGET_MS` — тогда шаги склеиваются, а архив может быть больше.
// Не задан — как на Vercel (по умолчанию всё так, как есть сегодня).

/** Шаг тяжёлого задания на Vercel: ≤ бюджета тика /api/cron/tick (52 с), иначе задание не захватывается никогда (S3b). */
export const VERCEL_STEP_BUDGET_MS = 50_000;
/** Бюджет тика на Vercel: функция 60 с. */
export const VERCEL_TICK_BUDGET_MS = 52_000;
/** Запас тика сверх шага: захват заданий и запись результата. */
export const TICK_MARGIN_MS = 2_000;
/** Потолок бюджета шага: сутки; разумнее держать минуты — иначе упавший воркер ждёт аренду. */
export const MAX_STEP_BUDGET_MS = 24 * 3600_000;
/** Лимит архива экспорта на Vercel: итоговый проход (склейка частей) обязан уложиться в один шаг. Подтверждается замером на staging. */
export const VERCEL_EXPORT_MAX_BYTES = 400 * 1024 * 1024;
/** ZIP без ZIP64 — не больше 4 ГБ; оставляем запас на каталог. */
export const ZIP_MAX_BYTES = 3_500 * 1024 * 1024;

function posInt(v: string | undefined): number | null {
  if (!v || !/^\d{1,13}$/.test(v)) return null;
  const n = Number(v);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

/**
 * Сколько миллисекунд есть у одного шага тяжёлого задания. Vercel — всегда 50 с (переменную не читаем: функцию всё равно
 * убьют). Контейнер — `JOBS_STEP_BUDGET_MS` от 10 с до суток; не задан или неверный — 50 с, как на Vercel.
 */
export function heavyStepBudgetMs(src: Source = process.env): number {
  if (isVercel(src)) return VERCEL_STEP_BUDGET_MS;
  const v = posInt(read(src, "JOBS_STEP_BUDGET_MS"));
  return v !== null && v >= 10_000 ? Math.min(v, MAX_STEP_BUDGET_MS) : VERCEL_STEP_BUDGET_MS;
}

/** Бюджет тика /api/cron/tick: не меньше, чем у Vercel, и с запасом сверх шага тяжёлого задания. */
export function tickBudgetMs(src: Source = process.env): number {
  return Math.max(VERCEL_TICK_BUDGET_MS, heavyStepBudgetMs(src) + TICK_MARGIN_MS);
}

/**
 * Предел размера архива «Экспорт книги». `EXPORT_MAX_BYTES` (1 МБ … 3,5 ГБ) — явно; иначе 400 МБ при шаге как на Vercel и 3,5 ГБ,
 * если хозяин поднял бюджет шага (склейка частей не упирается в 50 с). Больше предела — тёплое сообщение и письмо, не «Собираем» без конца.
 */
export function exportMaxBytes(src: Source = process.env): number {
  const own = posInt(read(src, "EXPORT_MAX_BYTES"));
  if (own !== null) return Math.min(Math.max(own, 1024 * 1024), ZIP_MAX_BYTES);
  return heavyStepBudgetMs(src) > VERCEL_STEP_BUDGET_MS ? ZIP_MAX_BYTES : VERCEL_EXPORT_MAX_BYTES;
}
