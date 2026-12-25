// S1б (docs/v3/AUTH.md §3–§4): чистые формулы входа — без базы, окружения и server-only, под тесты.
//
// Почта — персональные данные (принцип приватности №1): в базу и логи попадают только HMAC и шифртекст, в интерфейс —
// маска «d•••@g•••.com». Перец AUTH_PEPPER — отдельный от TOKEN_PEPPER (решение S1б, docs/DECISIONS.md): потеря или
// смена одного не закрывает вход другим путём, и AUTH_PEPPER один на все регионы (login_index, AUTH.md §5), а TOKEN_PEPPER
// может быть свой у региона.
import { createHmac, randomBytes, randomInt } from "node:crypto";

// ── параметры (Р6, Р10; AUTH.md §3–§4) ──
export const CODE_DIGITS = 6;
export const CODE_TTL_MS = 10 * 60_000;
export const CODE_MAX_ATTEMPTS = 5;
export const RESEND_AFTER_MS = 60_000;
export const CHALLENGE_TTL_MS = 15 * 60_000;
export const SESSION_TTL_MS = 30 * 24 * 3600_000; // скользящая
export const SESSION_MAX_MS = 180 * 24 * 3600_000; // предел от входа
export const SESSION_TOUCH_MS = 3600_000; // продлеваем не чаще раза в час
export const REAUTH_FRESH_MS = 10 * 60_000; // «код ещё раз» для опасных действий

const HOUR = 3600_000;
const DAY = 24 * HOUR;

/** Лимиты: почта — защита чужого ящика от потока писем; IP — от перебора и рассылки с одного адреса. */
export const RATE_LIMITS = {
  code_email: [
    { max: 5, windowMs: HOUR },
    { max: 10, windowMs: DAY },
  ],
  code_ip: [{ max: 20, windowMs: HOUR }],
  verify_ip: [{ max: 30, windowMs: HOUR }],
  /**
   * А2з (#1095 п. 5): глобальный хост — общий лимит запросов кода и проверки с одного IP (поверх лимитов региона: те
   * считаются в базе региона аккаунта). Считается в базе выкладки до поиска в индексе.
   */
  host_ip: [
    { max: 10, windowMs: 10 * 60_000 },
    { max: 40, windowMs: HOUR },
  ],
  /**
   * А2 (#1666, флаг account_nav): «Отправить чек на почту» в «Покупках» — не чаще раза в 10 минут на заказ (ключ — HMAC id
   * заказа) и не больше 5 в сутки на аккаунт (ключ — HMAC id аккаунта). Окно — не длиннее суток: события чистит auth.cleanup.
   */
  receipt_order: [{ max: 1, windowMs: 10 * 60_000 }],
  receipt_account: [{ max: 5, windowMs: DAY }],
} as const;
export type RateScope = keyof typeof RATE_LIMITS;

export const PEPPER_MIN_LENGTH = 32;
export const HEX64 = /^[0-9a-f]{64}$/;

// ── почта ──

/** Нормализация: обрезать пробелы, нижний регистр, без точки в конце домена. Gmail-точки и «+метки» не трогаем. */
export function normalizeEmail(raw: string): string {
  return raw.normalize("NFKC").trim().toLowerCase().replace(/\.+$/, "");
}

const EMAIL_RE = /^[^\s@<>(),;:"[\]]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;

/** Похоже на почту (после нормализации). Не RFC целиком — нам нужен ящик, куда дойдёт письмо. */
export function isEmail(email: string): boolean {
  return email.length <= 254 && EMAIL_RE.test(email);
}

/** Первая почта в свободном тексте (поле families.contact: «Анна, anna@mail.ru, +7…») — нормализованная, или null. */
export function emailInText(text: string | null | undefined): string | null {
  if (!text) return null;
  for (const part of text.split(/[\s,;<>()]+/)) {
    const e = normalizeEmail(part);
    if (e.includes("@") && isEmail(e)) return e;
  }
  return null;
}

/** «d•••@g•••.com»: первая буква имени и домена, зона целиком. Для экранов и писем — не для логов. */
export function maskEmail(email: string): string {
  const [local = "", domain = ""] = normalizeEmail(email).split("@");
  const dot = domain.lastIndexOf(".");
  const host = dot > 0 ? domain.slice(0, dot) : domain;
  const zone = dot > 0 ? domain.slice(dot) : "";
  return `${local.slice(0, 1)}•••@${host.slice(0, 1)}•••${zone}`;
}

/** Для логов: только домен («***@mail.ru») — так решил Данил для адаптера log. */
export function logEmail(email: string): string {
  const domain = normalizeEmail(email).split("@")[1] ?? "";
  return `***@${domain || "?"}`;
}

// ── HMAC ──

const mac = (pepper: string, s: string) => createHmac("sha256", pepper).update(s, "utf8").digest("hex");

export const emailHmac = (pepper: string, email: string) => mac(pepper, `email:${normalizeEmail(email)}`);
export const codeHmac = (pepper: string, emailH: string, code: string) => mac(pepper, `code:${emailH}:${code}`);
export const challengeHmac = (pepper: string, challenge: string) => mac(pepper, `challenge:${challenge}`);
/** S1в: коды смены почты — свой префикс и id заявки: код на старый адрес не подходит к новому и наоборот. */
export const changeCodeHmac = (pepper: string, changeId: string, side: "old" | "new", code: string) => mac(pepper, `echg:${side}:${changeId}:${code}`);
/** Т9 (#1080): код приглашения соавтора привязан к почте приглашённого — чужая почта с тем же кодом не войдёт. */
export const inviteCodeHmac = (pepper: string, emailH: string, code: string) => mac(pepper, `invite:${emailH}:${code}`);
export const sessionHash = (pepper: string, token: string) => mac(pepper, `session:${token}`);
export const ipHash = (pepper: string, ip: string) => mac(pepper, `ip:${ip}`);
/** Т14 (#1171): Google-аккаунт (sub из id_token), подтвердивший ящик кодом. Открытый sub в базу и cookie не идёт. */
export const googleSubHmac = (pepper: string, sub: string) => mac(pepper, `google-sub:${sub}`);
/** А2 (#1667): ссылка подтверждения передачи владения из письма — в базе только HMAC. */
export const transferHmac = (pepper: string, token: string) => mac(pepper, `owner-transfer:${token}`);
/** Ф9 (#2042): смена почты через поддержку — ссылка и код письма на новый адрес, ссылка «Это не я», IP. Код привязан к своей ссылке. */
export const supportEmailHmac = (pepper: string, kind: "confirm" | "code" | "cancel" | "ip", value: string) => mac(pepper, `support-email:${kind}:${value}`);
/** А2 (#1666): ключ лимита повторного чека — HMAC id (заказа или аккаунта), чтобы в auth_rate не лежали id открыто. */
export const rateKeyHmac = (pepper: string, kind: "order" | "account", id: string) => mac(pepper, `rate:${kind}:${id}`);

/** А2 (#1667): сколько ждём подтверждения передачи владения получателем — потом передача отменяется. */
export const TRANSFER_TTL_MS = 7 * DAY;

/** Перец из окружения: пусто или короче PEPPER_MIN_LENGTH — null. */
export function parsePepper(raw: string | undefined | null): string | null {
  const v = raw?.trim();
  return v && v.length >= PEPPER_MIN_LENGTH ? v : null;
}

// ── случайные значения ──

/** Шесть цифр, равномерно (crypto.randomInt), с ведущими нулями. */
export function newCode(): string {
  return String(randomInt(0, 10 ** CODE_DIGITS)).padStart(CODE_DIGITS, "0");
}

// ── Т9 (#1080): код приглашения соавтора — 8 знаков без похожих (0/O, 1/I/L), в письме «XXXX-XXXX»; живёт 7 дней ──
export const INVITE_TTL_MS = 7 * DAY;
export const INVITE_MAX_ATTEMPTS = 5;
const INVITE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const INVITE_RE = /^[2-9A-HJKMNP-Z]{8}$/;

export function newInviteCode(): string {
  return Array.from({ length: 8 }, () => INVITE_ALPHABET[randomInt(0, INVITE_ALPHABET.length)]).join("");
}

/** «k7qh-m2xp» → «K7QHM2XP»; не похоже на код — null. */
export function cleanInviteCode(raw: string): string | null {
  const c = raw.normalize("NFKC").replace(/[\s-]/g, "").toUpperCase();
  return INVITE_RE.test(c) ? c : null;
}

/** Как показать код в письме и на экране: «K7QH-M2XP». */
export const formatInviteCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

/** 32 случайных байта в hex: токен сессии, challenge. */
export function newSecret(): string {
  return randomBytes(32).toString("hex");
}

export const CODE_RE = new RegExp(`^\\d{${CODE_DIGITS}}$`);

/** Ввод кода: «123 456», «１２３４５６» → «123456»; иначе null. */
export function cleanCode(raw: string): string | null {
  const c = raw.normalize("NFKC").replace(/[\s-]/g, "");
  return CODE_RE.test(c) ? c : null;
}

// ── лимиты ──

/** Можно ли ещё одно событие: times — моменты прежних событий (мс). retryAfterSec — когда освободится окно. */
export function rateCheck(scope: RateScope, times: number[], now: number): { ok: true } | { ok: false; retryAfterSec: number } {
  let wait = 0;
  for (const { max, windowMs } of RATE_LIMITS[scope]) {
    const recent = times.filter((t) => now - t < windowMs).sort((a, b) => a - b);
    if (recent.length >= max) wait = Math.max(wait, recent[recent.length - max]! + windowMs - now);
  }
  return wait > 0 ? { ok: false, retryAfterSec: Math.max(1, Math.ceil(wait / 1000)) } : { ok: true };
}

/** Самое длинное окно лимита — столько событий читаем из базы. */
export function rateWindowMs(scope: RateScope): number {
  return Math.max(...RATE_LIMITS[scope].map((l) => l.windowMs));
}

// ── сессии ──

/** Срок при входе: 30 дней, предел — 180 дней от входа. */
export function sessionTimes(now: number): { expiresAt: number; maxExpiresAt: number } {
  return { expiresAt: now + SESSION_TTL_MS, maxExpiresAt: now + SESSION_MAX_MS };
}

/** Продлить сессию? null — рано (продление не чаще раза в час); иначе новый срок (не дальше предела). */
export function slideSession(s: { lastSeenAt: number | null; createdAt: number; maxExpiresAt: number }, now: number): number | null {
  const last = s.lastSeenAt ?? s.createdAt;
  if (now - last < SESSION_TOUCH_MS) return null;
  return Math.min(now + SESSION_TTL_MS, s.maxExpiresAt);
}

/** Действует ли сессия. */
export function sessionAlive(s: { expiresAt: number; maxExpiresAt: number; revokedAt: number | null }, now: number): boolean {
  return s.revokedAt === null && now < s.expiresAt && now < s.maxExpiresAt;
}

/** Свежий ли последний код (для опасных действий). */
export function reauthFresh(reauthAt: number | null, now: number): boolean {
  return reauthAt !== null && now - reauthAt < REAUTH_FRESH_MS;
}

/** «iPhone · Safari» — короткая метка устройства. Полный User-Agent не храним. */
export function deviceLabel(ua: string | null | undefined): string | null {
  if (!ua) return null;
  const os = /iPhone/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? "Android"
        : /Mac OS X/.test(ua)
          ? "Mac"
          : /Windows/.test(ua)
            ? "Windows"
            : /Linux/.test(ua)
              ? "Linux"
              : null;
  const br = /YaBrowser/.test(ua)
    ? "Яндекс Браузер"
    : /Edg\//.test(ua)
      ? "Edge"
      : /(Chrome|CriOS)\//.test(ua)
        ? "Chrome"
        : /(Firefox|FxiOS)\//.test(ua)
          ? "Firefox"
          : /Safari\//.test(ua)
            ? "Safari"
            : null;
  const label = [os, br].filter(Boolean).join(" · ");
  return label ? label.slice(0, 60) : null;
}

/** next — только свой путь («/account», «/f/…»), без схемы, хоста и «//». Иначе запасной. */
export function safeNext(raw: string | null | undefined, fallback = "/account"): string {
  if (!raw || typeof raw !== "string") return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\") || /[\r\n]/.test(raw)) return fallback;
  return raw.slice(0, 300);
}
