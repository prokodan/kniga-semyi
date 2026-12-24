// Т11, принцип приватности №1: фильтр событий об ошибках. Чистые функции без обращений к сети и окружению — работают и в
// браузере (обезличиваем ДО отправки), и на сервере (обезличиваем ещё раз при приёме и перед Sentry: не верим браузеру).
// Идея — не «вырезать плохое», а пропускать только известное хорошее:
//   • сообщение: только ASCII, без ссылок, почт, токенов, id и «длинных» кавычек (JSON.parse любит цитировать кусок текста рассказа);
//   • путь: только узор маршрута (/record/:token/q/3), query и hash отбрасываются, любой «непохожий на слово» сегмент — :id;
//   • файлы стека: путь без домена и query; чужие схемы (расширения браузера) — «<other>»;
//   • семья: первые 8 знаков uuid, больше ничего.
// Имена переменных, значения, пользователь, заголовки, cookie, хлебные крошки в событие не попадают — для них нет полей.
import type { ErrorContext, EventFrame, ScrubbedEvent } from "./types";

export const MAX_MESSAGE = 160;
export const MAX_FRAMES = 30;
const MAX_PATH = 120;

/** Маршруты, где следующий сегмент пути — токен семьи (как в lib/bot/privacy.ts; там же и ссылки /listen). */
const TOKEN_ROUTES = new Set(["f", "record", "book", "chapter", "draft", "checkout", "consent", "extras", "listen", "tale", "invite", "review", "rod", "take", "gift", "community", "join"]);
/** Сегмент, который считаем словом маршрута, а не данными: строчные латинские слова и «v2». */
const STATIC_SEGMENT = /^[a-z][a-z0-9-]{0,24}$/;
const SHORT_NUMBER = /^\d{1,3}$/;

const URL_RE = /\b[a-z][a-z0-9+.-]*:\/\/[^\s)"'<>]+/gi;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const UUID_RE = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
/** Ключи и токены по виду: GitHub, Telegram, JWT, sk-/pk-. */
const SECRETISH_RE = /\b(?:ghp|gho|github_pat|sk|pk|eyJ)[A-Za-z0-9_.-]{16,}\b/g;
const TG_TOKEN_RE = /\b\d{6,12}:[A-Za-z0-9_-]{30,}\b/g;
/** Длинный hex (access_token — 64 hex) и длинная «каша» из букв и цифр: токен по виду. */
const LONG_HEX_RE = /\b[0-9a-f]{24,}\b/gi;
const TOKENISH_RE = /\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{24,}\b/g;
const QUOTED_RE = /"[^"\n]*"|'[^'\n]*'|`[^`\n]*`/g;
const IDENT_RE = /^[A-Za-z_$][\w$.]{0,23}$/;
const NON_ASCII_RE = /[^\x00-\x7F]+/g;

/** Текст ошибки → безопасный короткий вид. Идемпотентен: scrubText(scrubText(x)) === scrubText(x). */
export function scrubText(input: unknown, max = MAX_MESSAGE): string {
  const raw = typeof input === "string" ? input : "";
  const out = raw
    .replace(URL_RE, "<url>")
    .replace(EMAIL_RE, "<email>")
    .replace(TG_TOKEN_RE, "<secret>")
    .replace(SECRETISH_RE, "<secret>")
    .replace(UUID_RE, "<id>")
    .replace(LONG_HEX_RE, "<secret>")
    .replace(TOKENISH_RE, "<secret>")
    // в кавычках оставляем только короткое имя (reading 'map'); всё остальное — вероятно кусок данных
    .replace(QUOTED_RE, (q) => (IDENT_RE.test(q.slice(1, -1)) ? q : `"…"`))
    .replace(NON_ASCII_RE, "…")
    .replace(/…(?:[\s,.;:!?—–-]*…)+/g, "…") // «… … …, …» — один след вместо россыпи
    .replace(/\s+/g, " ")
    .trim();
  return out.length > max ? `${out.slice(0, max - 1)}…` : out;
}

/** Путь страницы или ссылка → узор маршрута без токенов; query и hash отбрасываются. «/f/ab12…/q/3» → «/f/:token/q/3». */
export function routePattern(input: unknown): string {
  if (typeof input !== "string" || !input) return "/";
  let path = input;
  try {
    path = new URL(input, "http://x.invalid").pathname;
  } catch {
    path = input.split(/[?#]/)[0] ?? "";
  }
  const segs = path.split("/").filter(Boolean).slice(0, 8);
  const out: string[] = [];
  let prev = "";
  for (const seg of segs) {
    out.push(TOKEN_ROUTES.has(prev) ? ":token" : STATIC_SEGMENT.test(seg) || SHORT_NUMBER.test(seg) ? seg : ":id");
    prev = seg;
  }
  const s = `/${out.join("/")}`;
  return s.length > MAX_PATH ? s.slice(0, MAX_PATH) : s;
}

/** id семьи → первые 8 знаков; не uuid и не 8 hex — null (чужое сюда не пускаем). */
export function shortFamilyId(id: unknown): string | null {
  if (typeof id !== "string") return null;
  const v = id.trim().toLowerCase();
  if (/^[0-9a-f]{8}$/.test(v) || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v)) return v.slice(0, 8);
  return null;
}

/** Файл из кадра стека: без домена, query, токенов. */
export function frameFile(file: unknown): string | undefined {
  if (typeof file !== "string" || !file) return undefined;
  const wp = /^webpack-internal:\/\/\/(?:\([\w-]+\)\/)?(.+)$/.exec(file);
  if (wp) return /^[\w@./()[\]-]{1,120}$/.test(wp[1]!) ? wp[1] : "<source>"; // исходники — код, не данные
  if (!/^https?:\/\//i.test(file) && !file.startsWith("/")) return "<other>"; // chrome-extension://, native code…
  let path = file;
  try {
    path = new URL(file, "http://x.invalid").pathname;
  } catch {
    path = file.split(/[?#]/)[0] ?? "";
  }
  if (path.startsWith("/_next/") && /^[\w@./%-]{1,120}$/.test(path)) return path;
  return routePattern(path.replace(/\.(?:m?js|css|map|tsx?)$/i, "")); // расширение не делает сегмент «данными»
}

/** Имя функции из кода: слова, точки, скобки; без «@» и «/» (в них прячутся почты и пути). */
const FN_RE = /^[\w$.<>[\] -]{1,80}$/;
const num = (v: string | undefined) => (v && /^\d{1,7}$/.test(v) ? Number(v) : undefined);

/** Текст стека (Chrome / Firefox / Safari) → кадры. Только файл, функция, строка, столбец; новые кадры первыми. */
export function parseStack(stack: unknown): EventFrame[] {
  if (typeof stack !== "string") return [];
  const frames: EventFrame[] = [];
  for (const line of stack.split("\n")) {
    if (frames.length >= MAX_FRAMES) break;
    const chrome = /^\s*at (?:(.+?) \()?(.+?):(\d+):(\d+)\)?\s*$/.exec(line);
    const gecko = chrome ? null : /^\s*(.*?)@(.+?):(\d+):(\d+)\s*$/.exec(line);
    const m = chrome ?? gecko;
    if (!m) continue;
    const [, fn, file, l, c] = m;
    const frame: EventFrame = {};
    const f = frameFile(file);
    if (f) frame.file = f;
    if (fn && FN_RE.test(fn)) frame.fn = fn;
    const ln = num(l);
    const col = num(c);
    if (ln !== undefined) frame.line = ln;
    if (col !== undefined) frame.col = col;
    frames.push(frame);
  }
  return frames;
}

const WHERE_RE = /^[a-z0-9:_.-]{1,40}$/i;
const NAME_RE = /^[A-Za-z][\w.]{0,40}$/;
const DIGEST_RE = /^[0-9A-Za-z]{4,24}$/;

/** Ошибка (что угодно, что бросили) + контекст → событие, которое можно отправить. */
export function buildEvent(error: unknown, ctx: ErrorContext = {}, now: Date = new Date()): ScrubbedEvent {
  const e = error as { name?: unknown; message?: unknown; stack?: unknown } | null;
  const isObj = typeof error === "object" && error !== null;
  const rawName = isObj && typeof e?.name === "string" ? e.name : "Error";
  const message = typeof error === "string" ? error : isObj && typeof e?.message === "string" ? e.message : "non-error thrown";
  const family = shortFamilyId(ctx.familyId);
  return {
    name: NAME_RE.test(rawName) ? rawName : "Error",
    message: scrubText(message),
    frames: isObj ? parseStack(e?.stack) : [],
    where: ctx.where && WHERE_RE.test(ctx.where) ? ctx.where : "unknown",
    ...(ctx.route ? { route: routePattern(ctx.route) } : {}),
    ...(family ? { family } : {}),
    ...(ctx.digest && DIGEST_RE.test(ctx.digest) ? { digest: ctx.digest } : {}),
    at: now.toISOString(),
  };
}

/**
 * Приём чужого JSON (ручка ошибок браузера): проверить форму и обезличить заново — как будто браузеру нельзя верить.
 * Неизвестные поля отбрасываются; время ставит сервер. Не объект — null.
 */
export function normalizeReport(raw: unknown, now: Date = new Date()): ScrubbedEvent | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const frames: EventFrame[] = [];
  if (Array.isArray(r.frames)) {
    for (const f of r.frames.slice(0, MAX_FRAMES)) {
      if (typeof f !== "object" || f === null) continue;
      const x = f as Record<string, unknown>;
      const frame: EventFrame = {};
      const file = frameFile(x.file);
      if (file) frame.file = file;
      if (typeof x.fn === "string" && FN_RE.test(x.fn)) frame.fn = x.fn;
      if (typeof x.line === "number" && Number.isInteger(x.line) && x.line >= 0 && x.line < 1e7) frame.line = x.line;
      if (typeof x.col === "number" && Number.isInteger(x.col) && x.col >= 0 && x.col < 1e7) frame.col = x.col;
      frames.push(frame);
    }
  }
  const family = shortFamilyId(r.family);
  return {
    name: typeof r.name === "string" && NAME_RE.test(r.name) ? r.name : "Error",
    message: scrubText(r.message),
    frames,
    where: typeof r.where === "string" && WHERE_RE.test(r.where) ? r.where : "unknown",
    ...(typeof r.route === "string" && r.route ? { route: routePattern(r.route) } : {}),
    ...(family ? { family } : {}),
    ...(typeof r.digest === "string" && DIGEST_RE.test(r.digest) ? { digest: r.digest } : {}),
    at: now.toISOString(),
  };
}
