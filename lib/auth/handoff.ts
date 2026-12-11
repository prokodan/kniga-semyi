// А2ж (#1067, решение Данила 11.12): «передача входа» с глобального хоста на хост региона аккаунта.
// Вход на глобальном хосте отвечает одинаково для любой почты («код отправлен»); если аккаунт живёт в другом регионе, код
// выдаёт и проверяет регион аккаунта (его база), а после ВЕРНОГО кода браузер переходит на хост региона с билетом —
// там ставится cookie сессии (cookie глобального хоста региону не видна). До верного кода ответ не выдаёт, где аккаунт.
//
// Билет — AES-256-GCM, ключ = HMAC-SHA256(AUTH_PEPPER, "auth-handoff/v1") (перец общий для всех регионов, решение #982);
// внутри — токен новой сессии, регион и срок (60 с). Билет едет во фрагменте адреса (#…: не уходит на сервер, не пишется в
// логи прокси), страница региона сразу убирает его из адреса и отдаёт своей ручке POST /api/auth/handoff. Одноразовость —
// по самой сессии: принимается только сессия, которой ещё ни разу не пользовались (last_seen_at пусто).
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
}

export function sealHandoff(pepper: string, p: HandoffPayload): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(pepper), iv);
  c.setAAD(AAD);
  const body = Buffer.concat([c.update(JSON.stringify({ t: p.token, r: p.region, e: p.exp }), "utf8"), c.final()]);
  return Buffer.concat([iv, body, c.getAuthTag()]).toString("base64url");
}

/** Открыть билет для региона `region` на момент `now`. Подделка, чужой регион, срок вышел — null. */
export function openHandoff(pepper: string, ticket: string, region: string, now: number): string | null {
  try {
    if (!/^[A-Za-z0-9_-]{40,1024}$/.test(ticket)) return null;
    const raw = Buffer.from(ticket, "base64url");
    if (raw.length < 12 + 16 + 2) return null;
    const d = createDecipheriv("aes-256-gcm", key(pepper), raw.subarray(0, 12));
    d.setAAD(AAD);
    d.setAuthTag(raw.subarray(raw.length - 16));
    const json = Buffer.concat([d.update(raw.subarray(12, raw.length - 16)), d.final()]).toString("utf8");
    const v = JSON.parse(json) as { t?: unknown; r?: unknown; e?: unknown };
    if (typeof v.t !== "string" || typeof v.r !== "string" || typeof v.e !== "number") return null;
    if (v.r !== region || v.e <= now) return null;
    return v.t;
  } catch {
    return null;
  }
}
