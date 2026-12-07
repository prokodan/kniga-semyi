// P1a, принцип приватности №1 (07.12): в боте только обезличенное — без имён, текстов, токенов, контактов и ссылок с
// токеном семьи. Здесь три инструмента для всех выводов бота:
//   pseudo(familyId) — короткий псевдоним семьи (HMAC-SHA256 с солью BOT_PSEUDO_SALT); без соли — null, id не показываем;
//   kCount(n)        — число для группы с порогом k-анонимности (K_MIN): меньше порога — «<3»;
//   scrub(text)      — последняя линия обороны для внешнего текста (события Actions, ошибки): токены, ссылки с токеном,
//                      id семей, почта и телефоны вырезаются. Имена так не поймать — поэтому имён бот не читает из базы вовсе.
import { createHmac } from "node:crypto";
import { K_MIN } from "./config";

/** Псевдоним семьи для P1b: «fam-3k9x2a». Одна семья — один псевдоним при той же соли; обратно не восстановить. */
export function pseudo(familyId: string, salt: string | undefined): string | null {
  if (!salt || !familyId) return null;
  const h = createHmac("sha256", salt).update(familyId.toLowerCase()).digest();
  // 6 символов base32 (30 бит) — коллизия на сотнях семей практически исключена, а строка короткая.
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[h[i]! % 32];
  return `fam-${out}`;
}

/** Псевдоним или честный отказ — для любых выводов, где хотелось бы показать семью. */
export function familyLabel(familyId: string, salt: string | undefined): string {
  return pseudo(familyId, salt) ?? "семья (id скрыт: нет BOT_PSEUDO_SALT)";
}

/**
 * Число в группе с порогом k-анонимности. 0 показываем как 0 — пустая группа никого не выдаёт; 1…K_MIN-1 — «<K_MIN».
 */
export function kCount(n: number, k = K_MIN): string {
  if (!Number.isFinite(n) || n <= 0) return "0";
  return n < k ? `<${k}` : String(n);
}

/** Маршруты, где следующий сегмент пути — токен семьи. */
const TOKEN_ROUTES = ["f", "record", "book", "chapter", "draft", "checkout", "consent", "extras", "listen", "tale", "invite"];
const ROUTE_RE = new RegExp(`/(${TOKEN_ROUTES.join("|")})/[A-Za-z0-9_%.-]{6,}`, "g");
const UUID_RE = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
/** access_token — 64 hex. Длиннее 40 (git SHA) — токен или ключ. */
const LONG_HEX_RE = /\b[0-9a-f]{41,}\b/gi;
const SECRETISH_RE = /\b(?:ghp|gho|github_pat|sk|pk|eyJ)[A-Za-z0-9_.-]{16,}\b/g;
const TG_TOKEN_RE = /\b\d{6,12}:[A-Za-z0-9_-]{30,}\b/g;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
/** Телефоны KZ / RU (+7 777 123 45 67, 8(777)1234567) и международные «+» от 10 цифр. Даты и id запусков не трогаем. */
const PHONE_RE = /(?:\+7|(?<![\d/])8)[\s(-]*\d{3}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}(?!\d)|\+\d{10,14}(?!\d)/g;

/**
 * Обезличивание внешнего текста. Ссылки на GitHub и номера PR / issue не трогаем: в них нет данных семей.
 * UUID — возможно id семьи: заменяем псевдонимом (соль есть) или «•••».
 */
export function scrub(text: string, salt?: string): string {
  return text
    .replace(TG_TOKEN_RE, "•••")
    .replace(SECRETISH_RE, "•••")
    .replace(ROUTE_RE, (_m, route: string) => `/${route}/•••`)
    .replace(UUID_RE, (id) => pseudo(id, salt) ?? "•••")
    .replace(LONG_HEX_RE, "•••")
    .replace(EMAIL_RE, "•••@•••")
    .replace(PHONE_RE, "•••");
}
