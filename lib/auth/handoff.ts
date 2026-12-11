// А2ж (#1067, решение Данила 11.12): «передача входа» с глобального хоста на хост региона аккаунта.
// Вход на глобальном хосте отвечает одинаково для любой почты («код отправлен»); если аккаунт живёт в другом регионе, код
// выдаёт и проверяет регион аккаунта (его база), а после ВЕРНОГО кода браузер переходит на хост региона с билетом —
// там ставится cookie сессии (cookie глобального хоста региону не видна). До верного кода ответ не выдаёт, где аккаунт.
//
// Билет — AES-256-GCM, ключ = HMAC-SHA256(AUTH_PEPPER, "auth-handoff/v1") (перец общий для всех регионов, решение #982);
// внутри — токен новой сессии, регион и срок (60 с). Билет едет во фрагменте адреса (#…: не уходит на сервер, не пишется в
// логи прокси), страница региона сразу убирает его из адреса и отдаёт своей ручке POST /api/auth/handoff. Одноразовость —
// по самой сессии: принимается только сессия, которой ещё ни разу не пользовались (last_seen_at пусто).
// А2з (решение Данила 11.12 по #1095, п. 4): мягкая привязка билета к браузеру — в билете хэш сети IP (/24 для IPv4, /48
// для IPv6) и user-agent того, кто ввёл верный код. Хост региона сверяет со своим запросом: несовпадение — не отказ, а
// повторный код (сессия из билета гасится, человек вводит почту на хосте региона и получает новый код). Так присланный
// чужой билет (login CSRF) не входит молча, а мобильная сеть, сменившая адрес в пределах /24, вход не ломает.
// Чистый модуль без server-only и окружения — под тесты.
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";

/** Сколько живёт билет: браузер переходит сразу, дольше не нужно. */
export const HANDOFF_TTL_MS = 60_000;
/** Сессию из билета принимаем, только если ей не больше двух минут (запас на медленную сеть). */
export const HANDOFF_SESSION_MAX_AGE_MS = 2 * 60_000;

const AAD = Buffer.from("auth-handoff/v1");

function key(pepper: string): Buffer {
  return createHmac("sha256", pepper).update("auth-handoff/v1").digest();
}

export interface HandoffPayload {
  /** Токен новой сессии (в базе региона — только его HMAC). */
  token: string;
  /** Регион, для которого выдан билет: другой регион его не примет. */
  region: string;
  /** Срок (мс). */
  exp: number;
  /** Хэш сети IP и user-agent браузера, который ввёл код (handoffBinding). */
  bind: string;
}

/** Сеть адреса для мягкой привязки: IPv4 → первые три октета (/24), IPv6 → первые три группы (/48); иначе как есть. */
export function ipNetwork(ip: string): string {
  const v = (ip || "").trim().toLowerCase();
  const v4 = /^(?:::ffff:)?(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/.exec(v);
  if (v4) return `${v4[1]}.${v4[2]}.${v4[3]}.0/24`;
  if (v.includes(":")) {
    const [head = "", tail = ""] = v.split("::");
    const h = head ? head.split(":") : [];
    const t = v.includes("::") ? (tail ? tail.split(":") : []) : [];
    const groups = [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t];
    if (groups.length === 8 && groups.every((g) => /^[0-9a-f]{1,4}$/.test(g))) {
      return `${groups.slice(0, 3).map((g) => parseInt(g, 16).toString(16)).join(":")}::/48`;
    }
  }
  return v || "unknown";
}

/** Хэш привязки билета: HMAC(перец, сеть IP + user-agent). В билете и в логах — только он. */
export function handoffBinding(pepper: string, ip: string, userAgent: string | null): string {
  return createHmac("sha256", pepper)
    .update(`auth-handoff-bind/v1\n${ipNetwork(ip)}\n${(userAgent ?? "").slice(0, 512)}`)
    .digest("base64url");
}

export function sealHandoff(pepper: string, p: HandoffPayload): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(pepper), iv);
  c.setAAD(AAD);
  const body = Buffer.concat([c.update(JSON.stringify({ t: p.token, r: p.region, e: p.exp, b: p.bind }), "utf8"), c.final()]);
  return Buffer.concat([iv, body, c.getAuthTag()]).toString("base64url");
}

/**
 * Открыть билет для региона `region` на момент `now`. Подделка, чужой регион, срок вышел — null. Иначе — токен сессии и
 * хэш привязки (сверяет вызывающий: несовпадение — повторный код, не отказ).
 */
export function openHandoff(pepper: string, ticket: string, region: string, now: number): { token: string; bind: string } | null {
  try {
    if (!/^[A-Za-z0-9_-]{40,1024}$/.test(ticket)) return null;
    const raw = Buffer.from(ticket, "base64url");
    if (raw.length < 12 + 16 + 2) return null;
    const d = createDecipheriv("aes-256-gcm", key(pepper), raw.subarray(0, 12));
    d.setAAD(AAD);
    d.setAuthTag(raw.subarray(raw.length - 16));
    const json = Buffer.concat([d.update(raw.subarray(12, raw.length - 16)), d.final()]).toString("utf8");
    const v = JSON.parse(json) as { t?: unknown; r?: unknown; e?: unknown; b?: unknown };
    if (typeof v.t !== "string" || typeof v.r !== "string" || typeof v.e !== "number" || typeof v.b !== "string") return null;
    if (v.r !== region || v.e <= now) return null;
    return { token: v.t, bind: v.b };
  } catch {
    return null;
  }
}
