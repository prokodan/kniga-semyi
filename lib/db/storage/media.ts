// А4-1: подписанные ссылки на ручки приложения вместо ссылок хранилища (ADR 0002 §4: «подписанные ссылки на содержимое
// семьи уходят»). Файл семьи зашифрован — браузер не может читать его из хранилища напрямую: `signGet` отдаёт
// /api/media/<токен> (сервер расшифровывает, отвечает на Range), `signPut` — /api/media/upload/<токен> (браузер шлёт
// запись приложению, сервер шифрует потоком и кладёт в хранилище). Чистый модуль: секрет передаёт вызывающий.
//
// Токен = base64url(JSON) + "." + base64url(HMAC-SHA256(секрет, "ks-media:v1:" + JSON-часть)). В токене только бакет,
// путь (id семьи и рассказчика — не имена), срок, для загрузки — версия ключа и nonce заголовка (не секрет). Ни токена
// семьи, ни ключей.
import { createHmac, timingSafeEqual } from "node:crypto";

export const MEDIA_PREFIX = "/api/media/";
export const MEDIA_UPLOAD_PREFIX = "/api/media/upload/";

/** Размер части загрузки по кускам: 4 МБ (кратно блоку 64 КБ; тело функции Vercel ≤ 4,5 МБ). */
export const UPLOAD_PART_BYTES = 4 * 1024 * 1024;

export interface MediaGetClaim {
  op: "get";
  /** Бакет */
  b: string;
  /** Путь */
  p: string;
  /** Срок, секунды unix */
  e: number;
  /** Отдать файлом с этим именем */
  d?: string;
  /** Регион данных (не eu) */
  r?: string;
}

export interface MediaPutClaim {
  op: "put";
  b: string;
  p: string;
  e: number;
  /** Семья (чей ключ) */
  f: string;
  /** Версия ключа семьи */
  k: number;
  /** Базовый nonce заголовка, base64url (один на все части загрузки) */
  n: string;
  /** Тип файла (берётся отсюда, а не из заголовка запроса) */
  m: string;
  r?: string;
}

export type MediaClaim = MediaGetClaim | MediaPutClaim;

const DOMAIN = "ks-media:v1:";

function mac(secret: string, body: string): Buffer {
  return createHmac("sha256", secret).update(DOMAIN + body).digest();
}

export function signMedia(secret: string, claim: MediaClaim): string {
  const body = Buffer.from(JSON.stringify(claim), "utf8").toString("base64url");
  return `${body}.${mac(secret, body).toString("base64url")}`;
}

/** Проверить токен: подпись, срок, вид. Неверный или просроченный — null (без подробностей). */
export function verifyMedia<T extends MediaClaim["op"]>(secret: string, token: string, op: T, nowSec = Math.floor(Date.now() / 1000)): Extract<MediaClaim, { op: T }> | null {
  const m = /^([A-Za-z0-9_-]{8,4096})\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!m) return null;
  const want = mac(secret, m[1]!);
  const got = Buffer.from(m[2]!, "base64url");
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  let claim: MediaClaim;
  try {
    claim = JSON.parse(Buffer.from(m[1]!, "base64url").toString("utf8")) as MediaClaim;
  } catch {
    return null;
  }
  if (claim?.op !== op || typeof claim.b !== "string" || typeof claim.p !== "string" || !Number.isFinite(claim.e)) return null;
  if (claim.e < nowSec) return null;
  return claim as Extract<MediaClaim, { op: T }>;
}

/** Секрет подписи из окружения: MEDIA_URL_SECRET, не короче 32 знаков. */
export function parseMediaSecret(raw: string | undefined | null): string | null {
  const v = raw?.trim();
  return v && v.length >= 32 ? v : null;
}

/** Разбор заголовка Range для файла размера `size`: [от, до] включительно; null — без Range; "bad" — 416. */
export function parseRange(header: string | null, size: number): [number, number] | null | "bad" {
  if (!header) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === "" && m[2] === "")) return null; // несколько кусков и прочее — отдаём целиком
  if (size === 0) return "bad";
  let from: number;
  let to: number;
  if (m[1] === "") {
    const tail = Number(m[2]);
    if (tail === 0) return "bad";
    from = Math.max(0, size - tail);
    to = size - 1;
  } else {
    from = Number(m[1]);
    to = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (from >= size || from > to) return "bad";
  return [from, to];
}
