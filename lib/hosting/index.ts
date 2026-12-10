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

/** Окружение как задано (`APP_ENV`, иначе `VERCEL_ENV`), без нормализации; нет — undefined (локально). */
export function appEnvRaw(src: Source = process.env): string | undefined {
  return read(src, "APP_ENV") ?? read(src, "VERCEL_ENV");
}

/** production | preview | development (локально, в CI и когда ничего не задано — development). */
export function appEnv(src: Source = process.env): AppEnv {
  const v = appEnvRaw(src)?.toLowerCase();
  return v === "production" || v === "preview" ? v : "development";
}

/**
 * Публичный адрес ЭТОГО сайта (без завершающего «/» не гарантируется — как в `PROD_URL`).
 * `APP_ORIGIN` — явно (контейнер); на превью Vercel — адрес превью (#211: `VERCEL_BRANCH_URL`, иначе `VERCEL_URL`),
 * иначе QR книги, собранной на превью, вёл бы на прод; на проде и локально — `PROD_URL`.
 */
export function siteUrl(src: Source = process.env): string | undefined {
  const origin = read(src, "APP_ORIGIN");
  if (origin) return origin;
  if (appEnv(src) === "preview") {
    const host = read(src, "VERCEL_BRANCH_URL") ?? read(src, "VERCEL_URL");
    if (host) return host.startsWith("http") ? host : `https://${host}`;
  }
  return read(src, "PROD_URL");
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
