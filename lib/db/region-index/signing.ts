// А2з (решение Данила 11.12 по #1095, п. 1): регион пишет глобальный индекс через подписанную ручку глобального хоста
// (`POST /api/regions/index`), без доступа к глобальной базе на запись (роль region_index_reader — только select).
// Подпись — HMAC-SHA256 общего секрета регионов `REGIONS_SECRET` над «v1\n<время, мс>\n<тело>»; срок подписи — 5 минут
// в обе стороны (часы контейнеров). Повтор того же запроса безопасен: запись в индекс идемпотентна (строка есть — не
// трогаем, регион меняет только переезд А6). Чистый модуль без server-only и окружения — под тесты.
// Приватность №1: в теле — только id семьи, id региона и HMAC (ссылки, почты); секрет и подпись в лог не пишутся.
import { createHmac, timingSafeEqual } from "node:crypto";

export const INDEX_SIGNATURE_HEADER = "x-region-signature";
export const INDEX_TIMESTAMP_HEADER = "x-region-timestamp";
/** Срок подписи: запрос старше (или «из будущего» дальше) — 401 expired. */
export const INDEX_SIGNATURE_TTL_MS = 5 * 60_000;
/** Минимальная длина общего секрета регионов (как у перцев). */
export const REGIONS_SECRET_MIN_LENGTH = 32;

/** Операции записи индекса из региона. Переезда (move) здесь нет: его делает глобальная часть (А6). */
export type IndexWriteOp =
  | { op: "family"; familyId: string; region: string }
  | { op: "tokens"; hmacs: string[]; region: string }
  | { op: "account"; hmac: string; region: string };

export function parseRegionsSecret(raw: string | null | undefined): string | null {
  const v = raw?.trim();
  return v && v.length >= REGIONS_SECRET_MIN_LENGTH ? v : null;
}

/**
 * Подпись тела. domain разделяет назначения одного секрета (А6-2): «v1» — запись индекса (#1095), «peer1» — запросы между
 * регионами (#1114 п. 1, 4) — подпись одного вида не подходит к другому.
 */
export function signIndexBody(secret: string, body: string, ts: number, domain: "v1" | "peer1" = "v1"): string {
  return createHmac("sha256", secret).update(`${domain}\n${ts}\n${body}`).digest("hex");
}

export type IndexSignatureCheck = { ok: true } | { ok: false; error: "bad_signature" | "expired" };

/** Проверить подпись запроса: сначала подпись (иначе «expired» подсказал бы, что формат верный), потом срок. */
export function checkIndexSignature(i: { secret: string; body: string; ts: string | null; signature: string | null; now: number; domain?: "v1" | "peer1" }): IndexSignatureCheck {
  const ts = Number(i.ts);
  if (!i.ts || !/^\d{10,16}$/.test(i.ts) || !Number.isSafeInteger(ts)) return { ok: false, error: "bad_signature" };
  const sig = i.signature?.trim().toLowerCase() ?? "";
  if (!/^[0-9a-f]{64}$/.test(sig)) return { ok: false, error: "bad_signature" };
  const want = Buffer.from(signIndexBody(i.secret, i.body, ts, i.domain ?? "v1"), "hex");
  if (!timingSafeEqual(want, Buffer.from(sig, "hex"))) return { ok: false, error: "bad_signature" };
  if (Math.abs(i.now - ts) > INDEX_SIGNATURE_TTL_MS) return { ok: false, error: "expired" };
  return { ok: true };
}

const HMAC_RE = /^[0-9a-f]{64}$/;
const REGION_RE = /^[a-z][a-z0-9]{1,15}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Разобрать тело ручки. Мусор — null (400). Ключи — только HMAC-SHA256 в hex, регион — id вида kz1, семья — uuid. */
export function parseIndexWrite(v: unknown): IndexWriteOp | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  if (typeof o.region !== "string" || !REGION_RE.test(o.region)) return null;
  if (o.op === "family") {
    const id = typeof o.familyId === "string" ? o.familyId.toLowerCase() : "";
    return UUID_RE.test(id) ? { op: "family", familyId: id, region: o.region } : null;
  }
  if (o.op === "tokens") {
    const hs = Array.isArray(o.hmacs) ? o.hmacs : [];
    if (!hs.length || hs.length > 50 || !hs.every((h) => typeof h === "string" && HMAC_RE.test(h))) return null;
    return { op: "tokens", hmacs: [...new Set(hs as string[])], region: o.region };
  }
  if (o.op === "account") {
    return typeof o.hmac === "string" && HMAC_RE.test(o.hmac) ? { op: "account", hmac: o.hmac, region: o.region } : null;
  }
  return null;
}

export type FetchLike = (url: string, init: { method: string; headers: Record<string, string>; body: string; signal?: AbortSignal }) => Promise<{ ok: boolean; status: number }>;

/**
 * Запись индекса из выкладки региона: подписанный POST на `<глобальный хост>/api/regions/index`. Ошибка — исключение
 * «region_index: глобальный хост <код>» (ловит и пишет в лог вызывающий — quietly; создание семьи и вход не падают).
 */
export class SignedIndexWriter {
  constructor(
    private origin: string,
    private secret: string,
    private fetchImpl: FetchLike,
    private now: () => number = Date.now,
  ) {}

  async send(op: IndexWriteOp): Promise<void> {
    const body = JSON.stringify(op);
    const ts = this.now();
    let status = 0;
    try {
      const r = await this.fetchImpl(`${this.origin}/api/regions/index`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          [INDEX_TIMESTAMP_HEADER]: String(ts),
          [INDEX_SIGNATURE_HEADER]: signIndexBody(this.secret, body, ts),
        },
        body,
        signal: AbortSignal.timeout(5_000),
      });
      if (r.ok) return;
      status = r.status;
    } catch {
      throw new Error("region_index: глобальный хост недоступен");
    }
    throw new Error(`region_index: глобальный хост ${status}`);
  }

  putFamily(familyId: string, region: string) {
    return this.send({ op: "family", familyId: familyId.toLowerCase(), region });
  }
  async putTokens(hmacs: readonly string[], region: string) {
    if (hmacs.length) await this.send({ op: "tokens", hmacs: [...hmacs], region });
  }
  putAccount(hmac: string, region: string) {
    return this.send({ op: "account", hmac, region });
  }
}
