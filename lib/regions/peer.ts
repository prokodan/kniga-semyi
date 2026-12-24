// А6-2 (решения Данила 11.12 по #1114 п. 1 и п. 4): подписанные запросы между регионами — только то, что нужно другому
// региону, без содержимого книг. Чистая часть (без server-only и окружения): разбор, подпись, ответы по базе региона.
//
//  · books — «Мои книги» домашнего региона аккаунта собирают книги из других регионов: по HMAC почты (accounts.email_hmac,
//    перец общий) регион отдаёт id книги, название, статус и роль — без текстов, ссылок, участников и файлов.
//  · paid_books — «вторая книга −20 %»: сколько РАЗНЫХ книг оплачено в этих семьях региона (одно число).
//  · family_key (#1127) — переезд семьи: регион открывает ключ семьи у себя и отдаёт его запечатанным открытым ключом того, кто
//    спросил (REGION_SEAL_KEYS этого региона, не из запроса). Живой семье, которая не переезжает, — отказ.
//  · family_key_check (#1748) — перед уничтожением старой копии: открывается ли здесь ключ семьи и тот ли он. Ключ наружу не
//    отдаётся — только ответ same | rotated | differs | none | broken на присланный отпечаток (HMAC ключом).
//
// Подпись — HMAC-SHA256 общего секрета регионов (REGIONS_SECRET) над «peer1\n<время>\n<тело>» (другое назначение, чем запись
// индекса «v1» — подписи не взаимозаменяемы), срок — 5 минут. Ручка — POST /api/regions/peer на хосте каждого региона.
import type { KeyObject } from "node:crypto";
import type { FamilyRole } from "@/lib/auth/roles";
import type { FamilyKeys } from "@/lib/db/keys";
import { checkFamilyKey, KEY_STATES, type KeyState } from "@/lib/db/keys/check";
import { sealDek } from "@/lib/db/keys/sealed";
import type { DbOrTx } from "@/lib/db/sql/core";
import { familyExists, movedTo, writeLockedAt } from "@/lib/db/sql/move";
import { peerBookRows } from "@/lib/db/sql/peer";
import { checkIndexSignature, INDEX_SIGNATURE_HEADER, INDEX_TIMESTAMP_HEADER, signIndexBody, type FetchLike } from "@/lib/db/region-index/signing";

export const PEER_PATH = "/api/regions/peer";

const HMAC_RE = /^[0-9a-f]{64}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const ROLES: readonly FamilyRole[] = ["owner", "editor", "viewer"];

export type PeerOp =
  | { op: "books"; login: string }
  | { op: "paid_books"; families: string[] }
  | { op: "family_key"; family: string; version: number; to: string }
  | { op: "family_key_check"; family: string; version: number; proof: string };

/** Книга глазами другого региона: id, название, статус, роль. pending — участник объединён переездом и ещё не подтвердил код. */
export interface PeerBook {
  id: string;
  name: string;
  status: "active" | "moving" | "pending";
  role: FamilyRole;
}

export function parsePeerOp(v: unknown): PeerOp | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  if (o.op === "books") return typeof o.login === "string" && HMAC_RE.test(o.login) ? { op: "books", login: o.login } : null;
  if (o.op === "paid_books") {
    const ids = Array.isArray(o.families) ? o.families : [];
    if (!ids.length || ids.length > 200 || !ids.every((x) => typeof x === "string" && UUID_RE.test(x))) return null;
    return { op: "paid_books", families: [...new Set(ids as string[])] };
  }
  if (o.op === "family_key" || o.op === "family_key_check") {
    const v = o.version;
    if (typeof o.family !== "string" || !UUID_RE.test(o.family) || !Number.isInteger(v) || (v as number) < 1 || (v as number) > 10_000) return null;
    const of = { family: o.family, version: v as number };
    if (o.op === "family_key") return typeof o.to === "string" && /^[a-z0-9]{2,10}$/.test(o.to) ? { op: "family_key", ...of, to: o.to } : null;
    return typeof o.proof === "string" && HMAC_RE.test(o.proof) ? { op: "family_key_check", ...of, proof: o.proof } : null;
  }
  return null;
}

/** Проверка подписи запроса между регионами (домен peer1). */
export function checkPeerSignature(i: { secret: string; body: string; ts: string | null; signature: string | null; now: number }) {
  return checkIndexSignature({ ...i, domain: "peer1" });
}

/** #1127: ключ отдаётся только переезжающей семье: копия ещё не записана, запись закрыта или это старая копия. */
export async function familyKeyAllowed(db: DbOrTx, familyId: string): Promise<boolean> {
  if (!(await familyExists(db, familyId))) return true;
  return (await writeLockedAt(db, familyId)) !== null || (await movedTo(db, familyId)) !== null;
}

/** Ответ на family_key: ключ семьи, запечатанный открытым ключом региона, который спросил; или код отказа. */
export async function familyKeyAnswer(
  db: DbOrTx,
  keys: Pick<FamilyKeys, "sealVersion">,
  pub: KeyObject,
  op: Extract<PeerOp, { op: "family_key" }>,
): Promise<{ sealed: string } | { error: "not_moving" | "no_key" }> {
  if (!(await familyKeyAllowed(db, op.family))) return { error: "not_moving" };
  const sealed = await keys.sealVersion(op.family, op.version, (dek, aad) => sealDek(pub, dek, aad));
  return sealed ? { sealed: Buffer.from(sealed).toString("base64") } : { error: "no_key" };
}

/** Ответ на family_key_check: ключ открывается здесь же, наружу — только состояние. */
export async function familyKeyCheckAnswer(k: Parameters<typeof checkFamilyKey>[0], op: Extract<PeerOp, { op: "family_key_check" }>): Promise<{ state: KeyState }> {
  return { state: await checkFamilyKey(k, op.family, op.version, op.proof) };
}

/** Ответ на books по базе этого региона. Старые копии переехавших книг (moved_to) не показываем — книга уже в другом месте. */
export async function peerBooks(db: DbOrTx, loginHmac: string): Promise<PeerBook[]> {
  if (!HMAC_RE.test(loginHmac)) return [];
  return (await peerBookRows(db, loginHmac))
    .filter((x) => (ROLES as readonly string[]).includes(x.role))
    .map((x) => ({ id: x.id, name: x.name ?? "", role: x.role as FamilyRole, status: x.pending ? "pending" : x.locked ? "moving" : "active" }));
}

/** Разобрать ответ books (от другого региона — проверяем форму, лишнее отбрасываем). */
export function parsePeerBooks(v: unknown): PeerBook[] {
  const list = v && typeof v === "object" && Array.isArray((v as { books?: unknown }).books) ? (v as { books: unknown[] }).books : [];
  const out: PeerBook[] = [];
  for (const b of list.slice(0, 50)) {
    const o = b as Record<string, unknown>;
    if (typeof o.id !== "string" || !UUID_RE.test(o.id) || typeof o.name !== "string") continue;
    if (!(ROLES as readonly unknown[]).includes(o.role) || !["active", "moving", "pending"].includes(String(o.status))) continue;
    out.push({ id: o.id, name: o.name.slice(0, 200), role: o.role as FamilyRole, status: o.status as PeerBook["status"] });
  }
  return out;
}

/** Клиент запросов к хосту другого региона. Ошибка — исключение «peer: <код>» без значений (вызывающий ловит и пропускает регион). */
export class PeerClient {
  constructor(
    private secret: string,
    private fetchImpl: (url: string, init: Parameters<FetchLike>[1]) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>,
    private now: () => number = Date.now,
  ) {}

  async ask(origin: string, op: PeerOp): Promise<unknown> {
    const body = JSON.stringify(op);
    const ts = this.now();
    let r: { ok: boolean; status: number; json(): Promise<unknown> };
    try {
      r = await this.fetchImpl(`${origin}${PEER_PATH}`, {
        method: "POST",
        headers: { "content-type": "application/json", [INDEX_TIMESTAMP_HEADER]: String(ts), [INDEX_SIGNATURE_HEADER]: signIndexBody(this.secret, body, ts, "peer1") },
        body,
        signal: AbortSignal.timeout(4_000),
      });
    } catch {
      throw new Error("peer: регион недоступен");
    }
    if (!r.ok) throw new Error(`peer: регион ответил ${r.status}`);
    return r.json();
  }

  async books(origin: string, loginHmac: string): Promise<PeerBook[]> {
    return parsePeerBooks(await this.ask(origin, { op: "books", login: loginHmac }));
  }

  /** #1127: ключ семьи этой версии, запечатанный регионом для региона `to`. */
  async familyKey(origin: string, i: { family: string; version: number; to: string }): Promise<Uint8Array> {
    const v = (await this.ask(origin, { op: "family_key", ...i })) as { sealed?: unknown };
    if (typeof v?.sealed !== "string" || !/^[A-Za-z0-9+/]{100,1024}={0,2}$/.test(v.sealed)) throw new Error("peer: ключ не получен");
    return new Uint8Array(Buffer.from(v.sealed, "base64"));
  }

  /** #1748: открывается ли ключ семьи в её регионе и тот ли он. */
  async familyKeyCheck(origin: string, i: { family: string; version: number; proof: string }): Promise<KeyState> {
    const v = (await this.ask(origin, { op: "family_key_check", ...i })) as { state?: unknown };
    const state = KEY_STATES.find((s) => s === v?.state);
    if (!state) throw new Error("peer: ключ не проверен");
    return state;
  }

  async paidBooks(origin: string, families: readonly string[]): Promise<number> {
    if (!families.length) return 0;
    const v = (await this.ask(origin, { op: "paid_books", families: [...families] })) as { count?: unknown };
    const n = Number(v?.count);
    return Number.isInteger(n) && n >= 0 && n < 10_000 ? n : 0;
  }
}
