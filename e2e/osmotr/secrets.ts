// Б1 (#1877): репозиторий публичный — в снимках, отчёте и логе прогона не бывает ссылок семей, кодов входа и ключей.
// Здесь признаки секрета в тексте. Экран закрывает stand.ts (маска до снимка), картинки перепроверяет qr.ts, файлы — finish.ts.

/** Страницы, у которых часть адреса — доступ к книге: /f/<токен>, /record/<токен>/…, /listen/<id>?s=<подпись>. */
const TOKEN_PAGES = "f|record|checkout|extras|book|consent|take|voices|v|listen|review|kin|draft|chapter|tale|api/books|api/families|api/export";

const RULES: { name: string; re: RegExp; to: string }[] = [
  { name: "токен в адресе", re: new RegExp(`/(${TOKEN_PAGES})/[A-Za-z0-9_-]{16,}`, "g"), to: "/$1/<ссылка>" },
  { name: "секрет в параметре", re: /([?&](?:token|s|invite|sig|signature|key|code|k|t|secret|share|hand|gift)=)[^&\s"'<>#)\]}]{4,}/g, to: "$1<скрыто>" },
  { name: "токен (hex)", re: /\b[0-9a-f]{64,}\b/gi, to: "<токен>" },
  { name: "JWT", re: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}(?:\.[A-Za-z0-9_-]+)?/g, to: "<ключ>" },
  { name: "ключ сервиса", re: /\b(?:sk-[A-Za-z0-9_-]{16,}|sb_secret_[A-Za-z0-9_-]{8,}|AIza[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})/g, to: "<ключ>" },
  { name: "Bearer", re: /\b(Bearer\s+)[A-Za-z0-9._~+/=-]{8,}/gi, to: "$1<ключ>" },
  { name: "код входа", re: /((?:код|code|PIN)[^0-9\n<>]{0,24})\b\d{4,8}\b/gi, to: "$1<код>" },
  { name: "пароль в адресе", re: /(\b[a-z]+:\/\/[^\s:/@]+:)[^\s@/]+@/gi, to: "$1<пароль>@" },
  { name: "почта", re: /\b[A-Za-z0-9._%+-]+@(?!(?:[a-z0-9-]+\.)*(?:example\.(?:com|org|net)|e2e\.test)\b)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[a-z]{2,}\b/gi, to: "<почта>" },
  // длинная случайная строка (base64url): есть и буквы разного размера, и цифры. SHA коммита (40 hex) не трогаем
  { name: "случайная строка", re: /(?<![A-Za-z0-9_+-])(?![0-9a-f]{40}(?![A-Za-z0-9_-]))(?=[A-Za-z0-9_-]*[a-z])(?=[A-Za-z0-9_-]*[A-Z])(?=[A-Za-z0-9_-]*[0-9])[A-Za-z0-9_-]{30,}/g, to: "<строка>" },
  // номер книги целиком в отчёт не пишем — короткий, как везде в репозитории (его же ждёт delete-families)
  { name: "полный номер", re: /\b([0-9a-f]{8})-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, to: "$1…" },
];

/** Все строки отчёта через redact — отчёт об упавшем шаге нужнее всего, терять его целиком нельзя. */
export function redactDeep<T>(x: T): T {
  if (typeof x === "string") return redact(x) as T;
  if (Array.isArray(x)) return x.map((v) => redactDeep(v)) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, redactDeep(v)])) as T;
  return x;
}

/** Текст без секретов: признаки выше плюс точные значения, которые узнал сценарий (токен книги, код). */
export function redact(text: string, known: Iterable<string> = []): string {
  let out = text;
  for (const v of known) if (v.length >= 4) out = out.split(v).join("<скрыто>");
  for (const r of RULES) out = out.replace(r.re, r.to);
  return out;
}

/** Какие секреты остались в тексте — только названия правил, без самих значений. */
export function leaks(text: string): string[] {
  return RULES.filter((r) => text.replace(r.re, r.to) !== text).map((r) => r.name);
}

/** Признаки секрета в видимом тексте страницы — для маски снимка (выражения уходят в браузер строками). */
export const SCREEN_SECRETS: string[] = [
  "[0-9a-f]{32,}",
  `/(?:${TOKEN_PAGES})/[A-Za-z0-9_-]{12,}`,
  "[?&](?:token|s|invite|sig|key|code)=[A-Za-z0-9_-]{4,}",
  "eyJ[A-Za-z0-9_-]{10,}",
];

/** Что закрываем на снимке всегда: QR, поля и плашки с кодами, поля пароля, ссылки книги текстом. */
export const MASKED: string[] = [
  'svg[aria-label*="QR"]', 'img[alt*="QR"]', '[role="img"][aria-label*="QR"]', '[data-testid="hand-qr"]', '[data-testid="kiosk-family-qr"]',
  '[data-testid="dev-code"]', '[data-testid="dev-change-codes"]', '[data-testid="dev-invite-code"]', '[data-testid="dev-transfer-link"]', '[data-testid="people-dev-link"]',
  '[data-testid="auth-code"]', '[data-testid="account-invite-code"]', '[data-testid="invite-code"]', '[data-testid="kiosk-code"]', '[data-testid="kiosk-code-input"]',
  '[data-testid="kiosk-done-code"]', '[data-testid="tablet-code"]', '[data-testid="volunteer-code"]', '[data-testid="change-email-old-code"]', '[data-testid="change-email-new-code"]',
  '[data-testid="center-invite-url"]', '[data-testid="owner-link-value"]', '[data-testid="voices-link-url"]',
  'input[type="password"]', 'input[autocomplete="one-time-code"]',
];
